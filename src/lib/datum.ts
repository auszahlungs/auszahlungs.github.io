/** Stichtag des Builds: BUILD_DATE=2027-01-31 simuliert einen späteren Build, sonst heute. */
export const BUILD_DATUM = process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE) : new Date();
