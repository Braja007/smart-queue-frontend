import LottieImport from 'lottie-react';
const Lottie = typeof LottieImport === 'function' ? LottieImport : LottieImport.default;
import particlesAnimation from '../assets/new-background-lottie.json';

export default function ParticlesBackground() {
  return (
    <div className="particles-bg-container">
      <Lottie
        animationData={particlesAnimation}
        loop
        autoplay
        className="particles-bg-lottie"
        rendererSettings={{ preserveAspectRatio: 'xMidYMid slice' }}
      />
    </div>
  );
}
