import { type Room } from "@prisma/client";
import RoomCard from "../RoomCard";
import { type RoomProps } from "@/components/room/ViewRoom";
import withLanguage, { type WithLanguageProps } from "@/hof/withLanguage";

const RoomListOfCards = ({rooms, getLanguageId}: {rooms: Room[]} & WithLanguageProps) => {
    return (
        <>
            <div className="grid gap-x-4 gap-y-12 sm:grid-cols-2 grid-cols-1">
                {rooms.map((room) => {return <RoomCard key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />})}
            </div>
        </>
    );
};

export default withLanguage(RoomListOfCards);