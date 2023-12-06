interface Props {
  url: string;
}

const Video = ({url}: Props) => {
  return (
      <div className="absolute z-[-1] top-0 left-0 w-full h-[33rem] overflow-hidden opacity-40 bg-white">
          <video autoPlay muted loop id="video-slide" className="w-full">
          <source src={url} type="video/mp4"></source>
          Your browser does not support HTML5 video.
          </video>
      </div>
  );
};

export default Video;
