interface Props {
  url: string;
}

const Video = ({ url }: Props) => {
  return (
    <div className="absolute left-0 top-0 z-[-1] h-[33rem] w-full overflow-hidden bg-white opacity-40">
      <video autoPlay muted loop id="video-slide" className="w-full">
        <source src={url} type="video/mp4"></source>
        Your browser does not support HTML5 video.
      </video>
    </div>
  );
};

export default Video;
