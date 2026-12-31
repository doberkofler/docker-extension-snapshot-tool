import {z} from 'zod';

/**
 * Convert an unknown error value to a string.
 *
 * @param error - The error.
 * @returns The string representation.
 */
export const errorToString = (error: unknown): string => {
	if (typeof error === 'string') {
		return error;
	}

	if (error instanceof Error) {
		const parts = [error.message];
		if (typeof error.stack === 'string' && error.stack.length > 0) {
			parts.push(error.stack);
		}
		return parts.join('\n');
	}

	try {
		const serialized: unknown = JSON.stringify(error);
		return typeof serialized === 'string' ? serialized : 'Error';
	} catch {
		return 'Error';
	}
};

/**
 * Parse a Docker date string in the format "2025-11-02 22:33:14 +0100 CET".
 *
 * @param input - Docker formatted date.
 * @returns The parsed date.
 * @throws {Error} If the string does not match the expected format or produces an invalid date.
 */
export const parseDockerDate = (input: string): Date => {
	const match = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2}) (?<hour>\d{2}):(?<minute>\d{2}):(?<second>\d{2}) (?<offset>[+-]\d{4})/u.exec(input);
	if (!match?.groups) {
		throw new Error('Invalid date format');
	}

	const year = match.groups['year'] ?? '';
	const month = match.groups['month'] ?? '';
	const day = match.groups['day'] ?? '';
	const hour = match.groups['hour'] ?? '';
	const minute = match.groups['minute'] ?? '';
	const second = match.groups['second'] ?? '';
	const offset = match.groups['offset'] ?? '';

	// Reconstruct as ISO 8601 with timezone
	const isoString = `${year}-${month}-${day}T${hour}:${minute}:${second}${offset.slice(0, 3)}:${offset.slice(3)}`;

	const date = new Date(isoString);
	if (Number.isNaN(date.getTime())) {
		throw new TypeError('Invalid date values');
	}

	return date;
};

/**
 * Parse a Docker datetime string to a Date.
 *
 * @returns A Zod schema producing a Date.
 */
export const zDockerDateTime = z.string().transform((val): Date => parseDockerDate(val));

/**
 * Sort an array of objects by a specified string property.
 *
 * @template T - Object type.
 * @param arr - Array to sort.
 * @param key - Key of the string property to sort by.
 * @param ascending - Sort order (default: true).
 * @returns A new sorted array.
 * @throws {TypeError} If a property value is not a string.
 */
export const sortByStringProp = <T extends Record<string, unknown>>(arr: readonly T[], key: keyof T, ascending = true): T[] =>
	[...arr].sort((a, b) => {
		const aVal = a[key];
		const bVal = b[key];
		if (typeof aVal !== 'string' || typeof bVal !== 'string') {
			throw new TypeError(`Property '${String(key)}' must be of type string`);
		}
		const cmp = aVal.localeCompare(bVal);
		return ascending ? cmp : -cmp;
	});

const pad = (value: number): string => value.toString().padStart(2, '0');

/**
 * Format a date to a string.
 *
 * @param date - Date.
 * @returns String representation in format "YYYY.MM.DD HH24:MI:SS".
 */
export const formatDate = (date: Date): string => {
	const year = date.getFullYear();
	const month = pad(date.getMonth() + 1);
	const day = pad(date.getDate());
	const hour = pad(date.getHours());
	const minute = pad(date.getMinutes());
	const second = pad(date.getSeconds());

	return `${year}.${month}.${day} ${hour}:${minute}:${second}`;
};
