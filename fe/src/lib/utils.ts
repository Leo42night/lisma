export function toDate(val: Date | string): Date {
    return val instanceof Date ? val : new Date(val);
}