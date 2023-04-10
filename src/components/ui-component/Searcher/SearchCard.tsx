import {type Idea} from "@prisma/client";

function SearchCard({idea}: {idea:Idea}) {
    return(
      <div className="tc bg-light-green dib br3 pa3 ma2 grow bw2 shadow-5">
        {/* <img className="br-100 h3 w3 dib" alt={idea.title} src={process.env.PUBLIC_URL + idea.imgPath} /> */}
        <div>
          <h2>{idea.title}</h2>
          <p>{idea.description}</p>
        </div>
      </div>
    );
  }
  
  export default SearchCard;