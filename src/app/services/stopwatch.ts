/**
 * Simple timer
 */
export function timer() {
    const timeStart = new Date().getTime();
    return {
        /** <integer>s e.g 2 etc. */
        get seconds() {
            return Math.ceil((new Date().getTime() - timeStart) / 1000);
        },
        /** Milliseconds e.g. 2000 etc. */
        get ms() {
            return (new Date().getTime() - timeStart);
        }
    };
}
