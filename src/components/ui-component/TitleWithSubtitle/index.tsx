interface TitleWithSubtitleProps {
  Title: string;
  Subtitle: string;
}
export const TitleWithSubtitle = ({ Title, Subtitle }: TitleWithSubtitleProps) => {
  return (
    <>
      <div className="w-full justify-center py-5 text-black">
        <h3 className="mb-6">{Title}</h3>
        <h4>{Subtitle}</h4>
      </div>
    </>
  );
};

export default TitleWithSubtitle;
