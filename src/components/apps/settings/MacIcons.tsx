import React from 'react';
import { 
  IoPeople, IoWifi, IoBluetooth, IoGlobeOutline, IoShieldCheckmark, 
  IoNotifications, IoVolumeHigh, IoMoon, IoHourglass, IoSettings, 
  IoContrast, IoAccessibility, IoOptions, IoHandLeft, IoDesktop, 
  IoTv, IoImage, IoStar, IoBatteryFull, IoLockClosed, IoFingerPrint, 
  IoPerson, IoCard, IoLogoAppleAppstore, IoPrint
} from 'react-icons/io5';

const iconProps = { size: 14, color: 'white' };

// Premium macOS-style solid SVGs using Ionicons (closely matches SF Symbols)
export const MacIcons = {
  Family: () => <IoPeople {...iconProps} />,
  Wifi: () => <IoWifi {...iconProps} />,
  Bluetooth: () => <IoBluetooth {...iconProps} />,
  Network: () => <IoGlobeOutline {...iconProps} />,
  VPN: () => <IoShieldCheckmark {...iconProps} />,
  Notifications: () => <IoNotifications {...iconProps} />,
  Sound: () => <IoVolumeHigh {...iconProps} />,
  Focus: () => <IoMoon {...iconProps} />,
  ScreenTime: () => <IoHourglass {...iconProps} />,
  General: () => <IoSettings {...iconProps} />,
  Appearance: () => <IoContrast {...iconProps} />,
  Accessibility: () => <IoAccessibility {...iconProps} />,
  ControlCenter: () => <IoOptions {...iconProps} />,
  Siri: () => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="url(#siri-grad)">
      <defs>
        <linearGradient id="siri-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff2a6d" />
          <stop offset="50%" stopColor="#05d5ff" />
          <stop offset="100%" stopColor="#55ff46" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  Privacy: () => <IoHandLeft {...iconProps} />,
  Desktop: () => <IoDesktop {...iconProps} />,
  Displays: () => <IoTv {...iconProps} />,
  Wallpaper: () => <IoImage {...iconProps} />,
  ScreenSaver: () => <IoStar {...iconProps} />,
  Battery: () => <IoBatteryFull {...iconProps} />,
  LockScreen: () => <IoLockClosed {...iconProps} />,
  TouchID: () => <IoFingerPrint {...iconProps} />,
  Users: () => <IoPerson {...iconProps} />,
  ApplePay: () => <IoCard {...iconProps} />,
  AppStore: () => <IoLogoAppleAppstore {...iconProps} />,
  Printer: () => <IoPrint {...iconProps} />,
  Globe: () => <IoGlobeOutline {...iconProps} />,
  RemoteApp: () => <IoDesktop {...iconProps} />
};
