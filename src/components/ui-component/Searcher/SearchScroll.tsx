const Scroll = (props:any) => { //TODO CARLOS QUITA ESTO, SOLO ESTAMOS PROBANDO
    return( 
      <div style={{overflowY: 'scroll', height:'70vh'}}>
        {props.children}
      </div>	
    );
  }
  
export default Scroll;