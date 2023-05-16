import Image from 'next/image';
import parse from 'html-react-parser';
import type { RoomProps } from '@/components/room/ViewRoom';


const RoomDetail = ({room} : {room: RoomProps}) => {

    return (
        <>
            <div className='mr-5 flex w-3/4 flex-col'>
                <h2 className='w-full pt-5 pb-8'>{room?.name}</h2>
                <div className='bg-white shadow-md rounded'>
                    {room?.image && <Image alt={room?.name} src={room?.image} width={100} height={100} className='rounded-t border w-full max-h-80'/>}
                    <div className='mb-5 py-4 px-4'>
                       {parse(room?.description)}
                    </div>
                </div>
            </div>
        </>
    )
};

export default RoomDetail;