-- Where the person asking is from, because it decides what licence they can
-- drive on.
--
-- An Indian licence is handed over and checked at the car. A foreign one is
-- not enough on its own: the driver needs an International Driving Permit
-- alongside it, and finding that out when the car arrives is finding it out
-- too late for everybody. The business already sells to visitors -- there is
-- a service page for arriving from abroad -- and had no way to know which
-- enquiries were those until somebody rang back and asked.
--
-- Nullable, and not back-filled. Every enquiry already in the table was taken
-- without the question being asked, and guessing an answer for it would be
-- inventing a fact about a real customer. They stay blank.
--
-- VARCHAR rather than ENUM: the form offers two choices today, and a third
-- one later should be a line of markup rather than a table rebuild.
ALTER TABLE enquiries
  ADD COLUMN nationality VARCHAR(60) NULL AFTER email;
