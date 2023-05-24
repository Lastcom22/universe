import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import NameWithInitial from "../NameWithInitial";
import { Idea, User } from "@prisma/client";


interface UserInfoProps {
    ideas: Idea[]
}

const UserIdeas = ({ideas} : UserInfoProps) => {


    return (
       <>
        {ideas.map((idea) => idea.title)}
       </>
    );
};

export default UserIdeas;