import { env } from "@/env.mjs";
import { format, toZonedTime } from "date-fns-tz";

export const DateZoneTime = ({date}: {date: Date}) => {

    const timeZone = env.NEXT_PUBLIC_CONFIG_ZONETIME;
    const zonedDate = toZonedTime(new Date(date), timeZone);
    const formattedDate = format(zonedDate, 'yyyy-MM-dd\'T\'HH:mm', { timeZone });

    return formattedDate;

}