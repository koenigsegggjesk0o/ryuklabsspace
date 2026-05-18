'use client';

import { useState, useEffect } from 'react';

interface BatteryState {
  level: number;
  charging: boolean;
  supported: boolean;
}

export function useBattery(): BatteryState {
  const [state, setState] = useState<BatteryState>({
    level: 1,
    charging: false,
    supported: true,
  });

  useEffect(() => {
    let isMounted = true;
    let battery: any = null;

    const updateBattery = () => {
      if (isMounted && battery) {
        setState({
          level: battery.level,
          charging: battery.charging,
          supported: true,
        });
      }
    };

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((b: any) => {
        battery = b;
        updateBattery();

        battery.addEventListener('levelchange', updateBattery);
        battery.addEventListener('chargingchange', updateBattery);
      }).catch(() => {
        if (isMounted) setState(s => ({ ...s, supported: false }));
      });
    } else {
      if (isMounted) setState(s => ({ ...s, supported: false }));
    }

    return () => {
      isMounted = false;
      if (battery) {
        battery.removeEventListener('levelchange', updateBattery);
        battery.removeEventListener('chargingchange', updateBattery);
      }
    };
  }, []);

  return state;
}
