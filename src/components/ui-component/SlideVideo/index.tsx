import Video from '@/components/ui-component/Video';
import Button from '@/components/ui-component/Button';

const videoUrl = '/assets/videos/video-slide.mp4'

const SlideVideo = () => {
    return (
        <div className="rounded-none bg-cover bg-no-repeat min-h-350 relative mt-20 z-10">
        <Video url={videoUrl}/>
        <div className="video-slide-header max-w-6xl m-auto pt-10 pb-10">
            <div className="slide-text">
            <h1 className="text-5xl font-medium pt-8 pb-8 pl-5 border-l-8 border-cyan-500	">Te damos la bienvenida a #Innova</h1>
            <h2 className="text-2xl pt-8 pb-8 border-b-[1px] border-gray-300">Bienvenido al programa corporativo de innovación de nuestra organización</h2>
            <h4 className="text-lg pt-8 pb-8">Aquí podrás acceder a toda la información sobre actividades del área así como a informes, eventos, observatorio de startups y participar con tus ideas</h4>
            <Button label={"Descubre el programa de innovación >"}/>
            </div>
        </div>
    </div>
    );
};

  export default SlideVideo;
  

