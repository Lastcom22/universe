import { api } from "@/utils/api";
import FlashMessage from "@/utils/flash-messages/messages";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';

const SendEmail = ({ email, sendNotifications }: { email: string } & WithNotificationProps) => {
    const [counter, setCounter] = useState(60);
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [openFlash, setOpenFlash] = useState(true);
    const t = useTranslations('ConfirmEmail');
    const createNotification = api.users.sendNotificationValidate.useMutation();

    useEffect(() => {
        let interval: NodeJS.Timeout | undefined = undefined;

        if (counter > 0) {
            interval = setInterval(() => {
                setCounter((prevCounter) => prevCounter - 1);
            }, 1000);
        } else {
            setIsButtonDisabled(false);
            clearInterval(interval);
        }

        return () => clearInterval(interval);
    }, [counter]);

    const handleResendClick = () => {
        createNotification.mutateAsync({
            email
        }).then(() => sendNotifications()).catch((err) => console.log(err))

        setIsButtonDisabled(true);
        setCounter(60);
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen -mt-16">
            {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="info" title={t('info')} />}
            <div className="bg-white p-8 rounded shadow-md sm:w-2/4">
                <h2 className="text-2xl font-semibold mb-6">
                    {t('title')}
                </h2>
                <div className='flex justify-end my-8'>
                    <button
                        onClick={handleResendClick}
                        disabled={isButtonDisabled}
                        className={`bg-secondary text-white py-2 px-4 rounded ${isButtonDisabled ? 'cursor-not-allowed opacity-50' : ''
                            }`}
                    >
                        {isButtonDisabled ? t('btnCounter', { counter: counter }) : t('btnSent')}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default withNotification(SendEmail);