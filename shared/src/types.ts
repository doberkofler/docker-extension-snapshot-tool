import {z} from 'zod';

export const dateFromStringSchema = z.string().transform((val, ctx): Date => {
	const date = new Date(val);

	if (Number.isNaN(date.getTime())) {
		ctx.addIssue({
			code: 'custom',
			message: 'Invalid date string',
		});

		return z.NEVER;
	}

	return date;
});
