import Image from 'next/image';

interface IconTextColProps {
  image?: string;
  title: string;
  description?: string;
}

export const IconTextCol = ({ image, title, description }: IconTextColProps) => {
  return (
    <>
      <div className={`mx-2 flex w-full flex-col items-center py-2 text-center`}>
        {image && <Image src={image} alt="Content Image" width={70} height={70} className="pb-3" />}
        <h3 className="pb-4">{title}</h3>
        <p>{description}</p>
      </div>
    </>
  );
};

export default IconTextCol;
