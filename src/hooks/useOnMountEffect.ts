import React, { useEffect } from 'react';

const useOnMountEffect = (callback: React.EffectCallback, dependencies?: React.DependencyList | undefined) => {
  const calledOnce = React.useRef(false);

  useEffect(() => {
    if (calledOnce.current) {
      return;
    }
    callback();
    calledOnce.current = true;
  }, [callback, dependencies]);
};

export default useOnMountEffect;
