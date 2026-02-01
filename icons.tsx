import React from 'react';
import type { IconWeight, IconProps as PhosphorIconProps } from '@phosphor-icons/react';
import {
  Airplane as PhAirplane,
  ArrowClockwise as PhArrowClockwise,
  ArrowLeft as PhArrowLeft,
  ArrowRight as PhArrowRight,
  ArrowUpRight as PhArrowUpRight,
  Bell as PhBell,
  Brain as PhBrain,
  Briefcase as PhBriefcase,
  Camera as PhCamera,
  CaretDown as PhCaretDown,
  CaretLeft as PhCaretLeft,
  CaretRight as PhCaretRight,
  ChatCircle as PhChatCircle,
  Check as PhCheck,
  CheckCircle as PhCheckCircle,
  CircleNotch as PhCircleNotch,
  Code as PhCode,
  Compass as PhCompass,
  Confetti as PhConfetti,
  Cookie as PhCookie,
  Copyright as PhCopyright,
  CreditCard as PhCreditCard,
  Crown as PhCrown,
  Database as PhDatabase,
  DotsThree as PhDotsThree,
  Envelope as PhEnvelope,
  Eye as PhEye,
  EyeSlash as PhEyeSlash,
  FileText as PhFileText,
  FilmSlate as PhFilmSlate,
  Fire as PhFire,
  Funnel as PhFunnel,
  GameController as PhGameController,
  Gear as PhGear,
  Globe as PhGlobe,
  GraduationCap as PhGraduationCap,
  Hash as PhHash,
  Heart as PhHeart,
  Heartbeat as PhHeartbeat,
  House as PhHouse,
  Image as PhImage,
  InstagramLogo as PhInstagramLogo,
  Laptop as PhLaptop,
  Layout as PhLayout,
  Leaf as PhLeaf,
  Lightning as PhLightning,
  Link as PhLink,
  Lock as PhLock,
  MagnifyingGlass as PhMagnifyingGlass,
  MusicNote as PhMusicNote,
  Newspaper as PhNewspaper,
  Palette as PhPalette,
  PaperPlaneRight as PhPaperPlaneRight,
  PenNib as PhPenNib,
  PencilSimple as PhPencilSimple,
  Prohibit as PhProhibit,
  Robot as PhRobot,
  Rocket as PhRocket,
  Scales as PhScales,
  SealCheck as PhSealCheck,
  ShareNetwork as PhShareNetwork,
  Shield as PhShield,
  ShieldCheck as PhShieldCheck,
  SignOut as PhSignOut,
  Sparkle as PhSparkle,
  Stack as PhStack,
  Star as PhStar,
  TextT as PhTextT,
  Trophy as PhTrophy,
  Translate as PhTranslate,
  Trash as PhTrash,
  User as PhUser,
  UserCircle as PhUserCircle,
  Users as PhUsers,
  Wallet as PhWallet,
  WarningCircle as PhWarningCircle,
  X as PhX
} from '@phosphor-icons/react';

type LucideProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
  color?: string;
  strokeWidth?: number;
};

export type LucideIcon = React.ComponentType<LucideProps>;

const withIcon = (Icon: React.ComponentType<PhosphorIconProps>): LucideIcon => {
  const Wrapped: LucideIcon = ({ size = 24, color = 'currentColor', strokeWidth, fill, ...rest }) => {
    const weight: IconWeight = fill && fill !== 'none'
      ? 'fill'
      : strokeWidth && strokeWidth > 2
        ? 'bold'
        : 'duotone';
    return <Icon size={size} color={color} weight={weight} {...rest} />;
  };
  return Wrapped;
};

export const Airplane = withIcon(PhAirplane);
export const AlertCircle = withIcon(PhWarningCircle);
export const ArrowLeft = withIcon(PhArrowLeft);
export const ArrowRight = withIcon(PhArrowRight);
export const ArrowUpRight = withIcon(PhArrowUpRight);
export const BadgeCheck = withIcon(PhSealCheck);
export const Ban = withIcon(PhProhibit);
export const Bell = withIcon(PhBell);
export const Bot = withIcon(PhRobot);
export const Brain = withIcon(PhBrain);
export const Briefcase = withIcon(PhBriefcase);
export const Camera = withIcon(PhCamera);
export const Check = withIcon(PhCheck);
export const CheckCircle = withIcon(PhCheckCircle);
export const ChevronDown = withIcon(PhCaretDown);
export const ChevronLeft = withIcon(PhCaretLeft);
export const ChevronRight = withIcon(PhCaretRight);
export const Code2 = withIcon(PhCode);
export const Compass = withIcon(PhCompass);
export const Cookie = withIcon(PhCookie);
export const Copyright = withIcon(PhCopyright);
export const CreditCard = withIcon(PhCreditCard);
export const Crown = withIcon(PhCrown);
export const Database = withIcon(PhDatabase);
export const Edit3 = withIcon(PhPencilSimple);
export const Eye = withIcon(PhEye);
export const EyeOff = withIcon(PhEyeSlash);
export const FileText = withIcon(PhFileText);
export const Film = withIcon(PhFilmSlate);
export const Flame = withIcon(PhFire);
export const Gamepad2 = withIcon(PhGameController);
export const Globe = withIcon(PhGlobe);
export const GraduationCap = withIcon(PhGraduationCap);
export const Hash = withIcon(PhHash);
export const Heart = withIcon(PhHeart);
export const HeartPulse = withIcon(PhHeartbeat);
export const Home = withIcon(PhHouse);
export const ImagePlus = withIcon(PhImage);
export const Instagram = withIcon(PhInstagramLogo);
export const Languages = withIcon(PhTranslate);
export const Laptop = withIcon(PhLaptop);
export const Layout = withIcon(PhLayout);
export const Leaf = withIcon(PhLeaf);
export const Link = withIcon(PhLink);
export const Link2 = withIcon(PhLink);
export const ListFilter = withIcon(PhFunnel);
export const Lock = withIcon(PhLock);
export const Loader2 = withIcon(PhCircleNotch);
export const LogOut = withIcon(PhSignOut);
export const Mail = withIcon(PhEnvelope);
export const MessageCircle = withIcon(PhChatCircle);
export const MoreHorizontal = withIcon(PhDotsThree);
export const Music2 = withIcon(PhMusicNote);
export const Newspaper = withIcon(PhNewspaper);
export const Palette = withIcon(PhPalette);
export const PartyPopper = withIcon(PhConfetti);
export const PenTool = withIcon(PhPenNib);
export const Plane = withIcon(PhAirplane);
export const RefreshCw = withIcon(PhArrowClockwise);
export const Rocket = withIcon(PhRocket);
export const Scale = withIcon(PhScales);
export const Search = withIcon(PhMagnifyingGlass);
export const Send = withIcon(PhPaperPlaneRight);
export const Server = withIcon(PhDatabase);
export const Settings = withIcon(PhGear);
export const Share2 = withIcon(PhShareNetwork);
export const Shield = withIcon(PhShield);
export const ShieldCheck = withIcon(PhShieldCheck);
export const Sparkles = withIcon(PhSparkle);
export const Star = withIcon(PhStar);
export const Trophy = withIcon(PhTrophy);
export const Trash2 = withIcon(PhTrash);
export const Type = withIcon(PhTextT);
export const User = withIcon(PhUser);
export const UserRound = withIcon(PhUserCircle);
export const Users = withIcon(PhUsers);
export const Wallet = withIcon(PhWallet);
export const X = withIcon(PhX);
export const Zap = withIcon(PhLightning);
export const Layers = withIcon(PhStack);
