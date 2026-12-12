/**
 * Enquiry submission.
 *
 * Posts to the admin panel's public endpoint, which needs no sign-in.
 *
 * The panel is served from /admin on this same host, so this is a same-origin
 * request and CORS does not enter into it. The endpoint still sends its
 * allowlist headers, which cost nothing and keep it usable from elsewhere if
 * the site is ever split across hosts again.
 *
 * A chosen vehicle travels two ways: its id, so the panel can show the enquiry
 * against the real vehicle and count it there, and its name in `requirements`,
 * which is free text and still reads correctly years later when that vehicle
 * has been sold. The endpoint ignores an id it does not recognise -- the ids in
 * src/data/cars.ts are placeholders used only when the panel is unreachable --
 * so the name is what makes the enquiry answerable either way.
 */

import { apiUrl } from './api';
const ENDPOINT = apiUrl('enquiry-submit.php');

export interface EnquiryInput {
  name: string;
  phone: string;
  email?: string;
  pickupLocation?: string;
  startDate?: string;
  returnDate?: string;
  car?: string;
  /** The real vehicle id, when the fleet came from the panel. */
  vehicleId?: string;
  message?: string;
  /**
   * Indian, or a foreign national. It decides which licence is enough: an
   * Indian one is handed over at the car, a foreign one needs an
   * International Driving Permit beside it, and the day the car arrives is
   * too late for anybody to find that out.
   */
  nationality?: string;
  /** Hidden field. Real people leave it empty; bots fill it in. */
  website?: string;
}

/**
 * Why a phone number will not do, or null when it will.
 *
 * Here rather than in either form, because both forms post to one endpoint
 * and a rule written twice is a rule that disagrees with itself. It mirrors
 * admin/api/enquiry-submit.php exactly -- the same branches, the same
 * wording -- so the message a visitor reads is the same whether their
 * browser caught it or the server did. The server still checks: this is the
 * copy that saves the round trip, not the one that decides.
 *
 * Counting digits was all either side did, and ten to fifteen of anything
 * passed: 0000000000 and 1234567890 were both accepted, and both are
 * somebody who will never answer.
 *
 * An Indian mobile is ten digits beginning 6, 7, 8 or 9. That is enforced.
 * A number from anywhere else is not, and deliberately: visitors from abroad
 * are a real part of this trade, their numbering plans are their own, and a
 * rule written here for a country nobody checked would turn away a real
 * customer. So a number that carries a country code -- a plus, or a leading
 * 00 -- only has to be a plausible length.
 *
 * What is NOT allowed is a number with no country code that is not an Indian
 * one. 123456789 passed the first version of this: nine digits, no code,
 * read as foreign and waved through. It is a mistyped Indian number, and a
 * genuine foreign number cannot be rung from here without its code anyway,
 * so asking for the code is asking for the thing that makes it answerable.
 *
 * An Indian landline keeps its place: eleven digits beginning 0 is an STD
 * code and a number, and it answers.
 */
export function phoneProblem(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');

  // A country code, written either way people write one. The plus has to be
  // read off the raw string, because stripping punctuation throws it away.
  //
  // 00 counts only when a country code follows it. Plain `startsWith('00')`
  // let 0000000000 through: ten zeroes read as the 00 prefix and an
  // eight-digit foreign number, which is within length and is nonsense. No
  // country code begins with 0.
  const international = /^\s*\+/.test(phone) || /^00[1-9]/.test(digits);
  if (international) {
    const national = digits.replace(/^00/, '');
    return national.length < 8 || national.length > 15
      ? 'Please enter a valid phone number, with the country code.'
      : null;
  }

  // +91 without the plus, which is how a lot of people type it.
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(digits.slice(2))
      ? null
      : 'Please enter a valid Indian mobile number, or include the country code.';
  }

  // An STD code and a landline -- 04652 and six digits here. It is a number
  // that answers, so it is a number worth taking. The digit after the
  // leading 0 is the area code's first and is never another 0: without that,
  // eleven zeroes passed as a landline.
  if (/^0[1-9]\d{9}$/.test(digits)) return null;

  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits)
      ? null
      : 'Please enter a valid Indian mobile number, or include the country code.';
  }

  return 'Please enter a valid Indian mobile number, or include the country code.';
}


export type EnquiryResult =
  | { ok: true; enquiryNumber: string | null }
  | { ok: false; error: string; fields?: Record<string, string> };

export async function submitEnquiry(
  input: EnquiryInput,
): Promise<EnquiryResult> {
  const payload: Record<string, string> = {
    name: input.name,
    phone: input.phone,
    website: input.website ?? '',
  };

  if (input.email) payload.email = input.email;
  if (input.nationality) payload.nationality = input.nationality;
  if (input.pickupLocation) payload.pickup_location = input.pickupLocation;
  if (input.startDate) payload.start_date = input.startDate;
  if (input.returnDate) payload.return_date = input.returnDate;
  if (input.car) payload.requirements = `Vehicle of interest: ${input.car}`;
  if (input.vehicleId) payload.vehicle_id = input.vehicleId;
  if (input.message) payload.message = input.message;

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Network failure, DNS, or a CORS rejection — the browser gives us no
    // detail, so say something a caller can act on rather than guessing.
    return {
      ok: false,
      error:
        'Could not reach the booking service. Please check your connection, or call us directly.',
    };
  }

  let body: {
    ok?: boolean;
    enquiry_number?: string | null;
    error?: string;
    fields?: Record<string, string>;
  };
  try {
    body = await response.json();
  } catch {
    return { ok: false, error: 'The booking service returned an unexpected reply.' };
  }

  if (response.ok && body.ok) {
    return { ok: true, enquiryNumber: body.enquiry_number ?? null };
  }

  return {
    ok: false,
    error: body.error ?? 'Something went wrong. Please try again.',
    fields: body.fields,
  };
}
