import { type Room } from "@prisma/client";
import RoomCard from "../RoomCard";
import { type RoomProps } from "@/components/room/ViewRoom";

const RoomListOfCards = ({rooms}: {rooms: Room[]}) => {
    return (
        <>
            <div className="grid gap-x-4 gap-y-12 grid-cols-2">
                {rooms.map((room) => {return <RoomCard key={`room-${room.id}`} room={room as RoomProps} />})}
            </div>
        </>
    );
};

export default RoomListOfCards;