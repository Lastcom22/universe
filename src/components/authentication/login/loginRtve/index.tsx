/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/await-thenable */
import { type EdgeConfig } from "@/types/edge_config";
import { type User } from "@prisma/client";
import { signIn } from 'next-auth/react';
import { useTranslations } from "next-intl";
import { useRouter } from "next/router";

const LoginRtve = ({setting, user, error}: {setting: EdgeConfig; user?: User; error?: string}) => {
    const t = useTranslations('Login');
    const router = useRouter();
    const LoginError = router.query.error as string;

    const loginType = setting?.login.type === 'username';
    if (user) {
      signIn('credentials', {
        email: loginType ? user.name : user.email,
        password: '',
        type: 'token',
        redirect: false
      })
        .then(() => {
          router.push('/').catch((err) => console.log(err));
        })
        .catch((err) => console.error(err));
    } else {
      if (error) {
        router.replace(`/login?error=${error}`);
      }
    }

    return (
      <>
        {LoginError && t(LoginError)}
        <h3 className="font-semibold">Para iniciar sesión, accede a través de Intranet</h3>
      </>
    );
}

export default LoginRtve;