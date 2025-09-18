import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown, Eye, Star, TrendingUp, Users, Zap, ArrowRight, X, Play, MessageCircle, Instagram, Send, Shield, Gift, CheckCircle, Settings, Lock, User } from 'lucide-react';
import { supabase, portfolioService, contentService, type Work, type SiteContent } from './lib/supabase';
import { AdminPanel } from './components/AdminPanel';
import { portfolioData } from './data/portfolio';

// Интерфейсы для UI (с camelCase)
interface UIWork {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  fullImage: string;
  videoId?: string;
  isAnimated: boolean;
  created_at?: string;
  updated_at?: string;
}

interface UISiteContent {
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  phone: string;
  telegram: string;
  vk: string;
  instagram: string;
  youtube: string;
}

// Функции конвертации между форматами базы данных и UI
const convertWorkToUI = (work: Work): UIWork => ({
  id: work.id,
  title: work.title,
  description: work.description,
  thumbnail: work.thumbnail,
  fullImage: work.fullimage,
  videoId: work.videoid,
  isAnimated: work.isanimated,
  created_at: work.created_at,
  updated_at: work.updated_at
});

const convertWorkFromUI = (work: UIWork): Omit<Work, 'id' | 'created_at' | 'updated_at'> => ({
  title: work.title,
  description: work.description,
  thumbnail: work.thumbnail,
  fullimage: work.fullImage,
  videoid: work.videoId,
  isanimated: work.isAnimated
});

const convertContentToUI = (content: SiteContent): UISiteContent => ({
  heroTitle: content.herotitle,
  heroSubtitle: content.herosubtitle,
  heroDescription: content.herodescription,
  aboutTitle: content.abouttitle,
  aboutDescription: content.aboutdescription,
  phone: content.phone,
  telegram: content.telegram,
  vk: content.vk,
  instagram: content.instagram,
  youtube: content.youtube
});

const convertContentFromUI = (content: UISiteContent): SiteContent => ({
  herotitle: content.heroTitle,
  herosubtitle: content.heroSubtitle,
  herodescription: content.heroDescription,
  abouttitle: content.aboutTitle,
  aboutdescription: content.aboutDescription,
  phone: content.phone,
  telegram: content.telegram,
  vk: content.vk,
  instagram: content.instagram,
  youtube: content.youtube
});

interface MainSiteProps {
  works: UIWork[];
  siteContent: UISiteContent;
}


function MainSite({ works, siteContent }: MainSiteProps) {
  const [isVisible, setIsVisible] = useState<Record<string, boolean>>({});
  const [playingVideos, setPlayingVideos] = useState<Record<number, boolean>>({});
  const [clickCount, setClickCount] = useState(0);
  const [clickTimer, setClickTimer] = useState<NodeJS.Timeout | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(prev => ({
              ...prev,
              [entry.target.id]: true
            }));
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('[data-animate]');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const smoothScroll = (targetId: string) => {
    document.getElementById(targetId)?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  const toggleVideo = (workId: number) => {
    setPlayingVideos(prev => ({
      ...prev,
      [workId]: !prev[workId]
    }));
  };

  // Секретный вход в админ панель через 4 клика по фото
  const handlePhotoClick = () => {
    const newClickCount = clickCount + 1;
    setClickCount(newClickCount);

    // Сбрасываем таймер если он есть
    if (clickTimer) {
      clearTimeout(clickTimer);
    }

    // Если достигли 4 кликов, показываем окно входа
    if (newClickCount >= 4) {
      setClickCount(0);
      setShowLoginModal(true);
      return;
    }

    // Устанавливаем новый таймер на сброс счетчика
    const timer = setTimeout(() => {
      setClickCount(0);
    }, 2000); // 2 секунды на выполнение всех кликов

    setClickTimer(timer);
  };

  // Обработка входа в админ панель
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const correctUsername = 'k7Xp#2!qL9@zRn$b';
    const correctPassword = 'G$8gL2!q@9sT#p5*Wm&zX3%vR6wY^bK4';
    
    if (loginForm.username === correctUsername && loginForm.password === correctPassword) {
      setShowLoginModal(false);
      setLoginForm({ username: '', password: '' });
      setLoginError('');
      navigate('/админ');
    } else {
      setLoginError('Неверный логин или пароль');
      // Очищаем ошибку через 3 секунды
      setTimeout(() => setLoginError(''), 3000);
    }
  };

  // Закрытие модального окна
  const closeLoginModal = () => {
    setShowLoginModal(false);
    setLoginForm({ username: '', password: '' });
    setLoginError('');
  };

  // Разделяем работы на статичные и анимированные
  const staticWorks = works.filter(work => !work.isAnimated);
  const motionWorks = works.filter(work => work.isAnimated);

  // Обработчик для открытия админ панели (секретная комбинация)
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        window.location.href = '/админ';
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden" itemScope itemType="https://schema.org/WebPage">
      {/* Grid Background */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="grid-pattern w-full h-full"></div>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4" itemScope itemType="https://schema.org/Person">
        <div className="absolute inset-0 bg-gradient-to-br from-red-900/20 via-black to-black"></div>
        
        <div className="relative z-10 text-center max-w-6xl mx-auto">
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-r from-red-500 to-pink-500 p-1">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                <img 
                  src="https://i.postimg.cc/3wTYjHY9/image.jpg"
                  alt="Эрнест - профессиональный дизайнер карточек товаров для Wildberries и Ozon"
                  className="w-full h-full rounded-full object-cover"
                  onClick={handlePhotoClick}
                  itemProp="image"
                />
              </div>
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 bg-gradient-to-r from-white via-gray-200 to-red-400 bg-clip-text text-transparent leading-tight" itemProp="name">
            <span className="animate-slide-in-left">{siteContent.heroTitle}</span>
            <br />
            <span className="text-red-500 animate-slide-in-right">{siteContent.heroSubtitle}</span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-4xl mx-auto leading-relaxed animate-fade-in-up" itemProp="description">
            {siteContent.heroDescription}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-scale-in">
            <button 
              onClick={() => smoothScroll('portfolio')}
              className="glass-button px-8 py-4 flex items-center gap-2 hover:gap-3 transition-all duration-300"
            >
              Смотреть работы
              <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => smoothScroll('contact')}
              className="glass-button px-8 py-4 flex items-center gap-2 hover:gap-3 transition-all duration-300"
            >
              Заказать дизайн
              <Zap className="w-5 h-5" />
            </button>
          </div>

          <button 
            onClick={() => smoothScroll('problem-solution')}
            className="mt-16 animate-float flex flex-col items-center text-gray-400 hover:text-white transition-colors duration-300 mx-auto"
          >
            <span className="mb-2">Узнать больше</span>
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4" data-animate itemScope itemType="https://schema.org/AboutPage">
        <div className="max-w-4xl mx-auto">
          <div className={`glass-card p-12 transform transition-all duration-700 ${isVisible['about'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            <div className="grid md:grid-cols-3 gap-8 items-center">
              <div className="md:col-span-1">
                <div className="w-48 h-48 mx-auto rounded-full bg-gradient-to-r from-red-500 to-pink-500 p-1 animate-rotate-in">
                  <img 
                    src="https://i.postimg.cc/3wTYjHY9/image.jpg"
                    alt="Эрнест - опытный дизайнер карточек товаров с 3+ годами опыта"
                    className="w-full h-full rounded-full object-cover"
                    itemProp="image"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <h2 className="text-4xl font-bold mb-6 text-reveal" itemProp="name">
                  {siteContent.aboutTitle.split(' ')[0]} <span className="text-red-500">{siteContent.aboutTitle.split(' ')[1]}</span>
                </h2>
                {siteContent.aboutDescription.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="text-lg text-gray-300 leading-relaxed mb-6" itemProp="description">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section id="advantages" className="py-20 px-4" data-animate>
        <div className="max-w-6xl mx-auto">
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 transform transition-all duration-700 ${isVisible['advantages'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            {/* Креативность */}
            <div className="glass-card p-8 bg-gradient-to-br from-gray-900 to-black border-gray-700">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <Star className="w-8 h-8 text-black" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4">Креативность</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Я постоянно анализирую дизайны конкурентов и слежу трендам, 
                    чтобы создавать стильный и уникальный дизайн для ваших товаров.
                  </p>
                </div>
              </div>
            </div>

            {/* Безопасность */}
            <div className="glass-card p-8 bg-gradient-to-br from-blue-600 to-blue-800 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <Shield className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4">Безопасность</h3>
                  <p className="text-white/90 leading-relaxed">
                    Я работаю исключительно с премиальными изображениями 
                    с платных фотостоков, чтобы гарантировать легальность контента 
                    и избежать юридических рисков.
                  </p>
                </div>
              </div>
            </div>

            {/* Скидка 10% */}
            <div className="glass-card p-8 bg-gradient-to-br from-blue-600 to-blue-800 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <Gift className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4">Скидка 10%</h3>
                  <p className="text-white/90 leading-relaxed">
                    Если закажете 7+ слайдов, 
                    по промокоду «Ernest09» 
                    то я предоставлю скидку 
                    в размере 10% на ваш 
                    первый заказ!
                  </p>
                </div>
              </div>
            </div>

            {/* Всегда в сроки */}
            <div className="glass-card p-8 bg-gradient-to-br from-gray-900 to-black border-gray-700">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-8 h-8 text-black" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4">Всегда в сроки!</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Я гарантированно соблюдаю 
                    сроки выполнения заказов и 
                    оперативно отвечаю на все 
                    сообщения клиентов.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem-Solution Section */}
      <section id="problem-solution" className="py-20 px-4" data-animate>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-reveal">
            Превращаю проблемы в <span className="text-red-500">решения</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            <div className={`glass-card p-8 border-l-4 border-red-500 transform transition-all duration-700 ${isVisible['problem-solution'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <h3 className="text-2xl font-bold mb-6 text-red-400">❌ Проблемы</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Карточки сливаются с конкурентами</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 mt-1">•</span>
                  <span>CTR низкий, товар не замечают</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Визуал не вызывает доверия к бренду</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 mt-1">•</span>
                  <span>Скучный дизайн отпугивает покупателей</span>
                </li>
              </ul>
            </div>

            <div className={`glass-card p-8 border-l-4 border-green-500 transform transition-all duration-700 delay-200 ${isVisible['problem-solution'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <h3 className="text-2xl font-bold mb-6 text-green-400">✅ Решения</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Карточки цепляют с первых секунд</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Анимация выделяет товар среди других</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Визуал поднимает ценность продукта</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500 mt-1">•</span>
                  <span>Современный дизайн притягивает взгляд</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Gallery */}
      <section id="portfolio" className="py-20 px-4" data-animate itemScope itemType="https://schema.org/CreativeWork">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-reveal" itemProp="name">
              Примеры моих <span className="text-red-500">работ</span>
            </h2>
          </div>

          {/* Десктопная версия */}
          <div className={`hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 transform transition-all duration-1000 ${isVisible['portfolio'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            {staticWorks.map((work, index) => (
              <div
                key={index}
                className="relative aspect-[3/4] rounded-xl overflow-hidden hover:scale-105 hover:shadow-2xl hover:shadow-red-500/20 transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
                itemScope itemType="https://schema.org/ImageObject"
              >
                <img
                  src={work.thumbnail}
                  alt={`${work.title} - ${work.description}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  itemProp="contentUrl"
                />
                <meta itemProp="name" content={work.title} />
                <meta itemProp="description" content={work.description} />
              </div>
            ))}
          </div>

          {/* Мобильная версия */}
          <div className="md:hidden mobile-portfolio-grid">
            {staticWorks.map((work, index) => (
              <div key={index} className="mobile-portfolio-card" itemScope itemType="https://schema.org/ImageObject">
                <img
                  src={work.thumbnail}
                  alt={`${work.title} - ${work.description}`}
                  loading="lazy"
                  itemProp="contentUrl"
                />
                <meta itemProp="name" content={work.title} />
                <meta itemProp="description" content={work.description} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Motion Design Section */}
      <section id="motion-design" className="py-20 px-4" data-animate itemScope itemType="https://schema.org/VideoObject">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-reveal" itemProp="name">
              Моушн <span className="text-red-500">дизайн</span>
            </h2>
            <p className="text-xl text-gray-300 animate-fade-in-up" itemProp="description">
              Анимированные карточки товаров, которые привлекают внимание
            </p>
          </div>

          {/* Десктопная версия */}
          <div className={`hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 transform transition-all duration-1000 ${isVisible['motion-design'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            {motionWorks.map((work, index) => (
              <div
                key={index}
                className="relative aspect-[3/4] rounded-xl overflow-hidden group hover:scale-105 hover:shadow-2xl hover:shadow-red-500/20 transition-all duration-300"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {playingVideos[work.id] ? (
                  <div className="relative w-full h-full bg-black flex items-center justify-center">
                    <div className="text-center">
                      <Play className="w-12 h-12 text-white mb-3 mx-auto" />
                      <p className="text-white text-sm mb-3">Видео откроется в YouTube</p>
                      <a
                        href={work.videoId ? `https://www.youtube.com/watch?v=${work.videoId}` : work.fullImage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
                      >
                        <Play className="w-4 h-4" />
                        Смотреть
                      </a>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="relative cursor-pointer w-full h-full"
                    onClick={() => toggleVideo(work.id)}
                  >
                    <img
                      src={work.thumbnail}
                      alt={work.title}
                      className="w-full h-full object-cover rounded-xl"
                      loading="lazy"
                    />
                    
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center rounded-xl">
                      <Play className="w-12 h-12 text-white drop-shadow-lg animate-pulse" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Мобильная версия */}
          <div className="md:hidden mobile-portfolio-grid">
            {motionWorks.map((work, index) => (
              <div key={index} className="mobile-portfolio-card">
                {playingVideos[work.id] ? (
                  <div className="relative w-full h-full bg-black flex items-center justify-center">
                    <div className="text-center">
                      <Play className="w-12 h-12 text-white mb-3 mx-auto" />
                      <p className="text-white text-sm mb-3">Видео откроется в YouTube</p>
                      <a
                        href={work.videoId ? `https://www.youtube.com/watch?v=${work.videoId}` : work.fullImage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
                      >
                        <Play className="w-4 h-4" />
                        Смотреть
                      </a>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="relative cursor-pointer w-full h-full"
                    onClick={() => toggleVideo(work.id)}
                  >
                    <img
                      src={work.thumbnail}
                      alt={work.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="w-12 h-12 text-white drop-shadow-lg" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section id="results" className="py-20 px-4" data-animate>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-reveal">
            Что получают мои <span className="text-red-500">клиенты</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: TrendingUp, title: 'Больше кликов', desc: 'Рост CTR благодаря цепляющему дизайну' },
              { icon: Star, title: 'CTR в 1.5 раза', desc: 'Увеличение кликабельности карточек' },
              { icon: Users, title: 'Рост доверия', desc: 'Профессиональный вид повышает конверсию' },
            ].map((result, index) => (
              <div
                key={index}
                className={`glass-card p-8 text-center transform transition-all duration-700 shimmer-effect ${isVisible['results'] ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                <result.icon className="w-12 h-12 text-red-500 mx-auto mb-4 animate-float" />
                <h3 className="text-2xl font-bold mb-2">{result.title}</h3>
                <p className="text-gray-300">{result.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4" data-animate itemScope itemType="https://schema.org/ContactPage">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-reveal" itemProp="name">
            Хочешь, чтобы твой товар <span className="text-red-500">продавал?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto animate-fade-in-up" itemProp="description">
            Создам дизайн, который выделит твой товар среди тысяч конкурентов и 
            заставит покупателей обратить внимание именно на него
          </p>

          {/* Social Media Section */}
          <div className={`mb-12 transform transition-all duration-700 ${isVisible['contact'] ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`} itemScope itemType="https://schema.org/ContactPoint">
            <h3 className="text-2xl font-bold mb-8 text-gray-300 animate-scale-in">Связаться со мной</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <a
                href={siteContent.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-6 flex items-center gap-4 transition-all duration-300 group border-cyan-400/30 hover:border-cyan-400/60 hover:bg-cyan-400/10 animate-slide-in-left"
                itemProp="url"
              >
                <div className="text-center w-full">
                  <h4 className="font-semibold text-white" itemProp="name">Telegram</h4>
                  <p className="text-sm text-cyan-300">@ernestdesignn</p>
                </div>
              </a>

              <a
                href={siteContent.vk}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-6 flex items-center gap-4 transition-all duration-300 group border-blue-500/30 hover:border-blue-500/60 hover:bg-blue-500/10 animate-slide-in-left"
                style={{ animationDelay: '200ms' }}
                itemProp="url"
              >
                <div className="text-center w-full">
                  <h4 className="font-semibold text-white" itemProp="name">ВКонтакте</h4>
                  <p className="text-sm text-blue-300">ernestdesigner</p>
                </div>
              </a>

              <a
                href={siteContent.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-6 flex items-center gap-4 transition-all duration-300 group border-pink-400/30 hover:border-pink-400/60 hover:bg-gradient-to-r hover:from-yellow-400/10 hover:via-red-400/10 hover:to-purple-400/10 animate-slide-in-right"
                style={{ animationDelay: '400ms' }}
                itemProp="url"
              >
                <div className="text-center w-full">
                  <h4 className="font-semibold text-white" itemProp="name">Instagram</h4>
                  <p className="text-sm bg-gradient-to-r from-yellow-400 via-red-400 to-purple-400 bg-clip-text text-transparent">@ernest00079</p>
                </div>
              </a>

              <a
                href={siteContent.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card p-6 flex items-center gap-4 transition-all duration-300 group border-red-500/30 hover:border-red-500/60 hover:bg-red-500/10 animate-slide-in-right"
                style={{ animationDelay: '600ms' }}
                itemProp="url"
              >
                <div className="text-center w-full">
                  <h4 className="font-semibold text-white" itemProp="name">YouTube</h4>
                  <p className="text-sm text-red-300">@Ernest-s8y</p>
                </div>
              </a>
            </div>
            <meta itemProp="telephone" content="+7 978 070 06 27" />
            <meta itemProp="contactType" content="customer service" />
            <meta itemProp="areaServed" content="RU" />
            <meta itemProp="availableLanguage" content="Russian" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="glass-card p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Navigation */}
              <div>
                <h3 className="text-xl font-bold mb-4 text-white animate-slide-in-left">Навигация</h3>
                <ul className="space-y-2">
                  <li>
                    <button 
                      onClick={() => smoothScroll('about')}
                      className="text-gray-300 hover:text-red-500 transition-colors duration-300"
                    >
                      Кто я
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => smoothScroll('problem-solution')}
                      className="text-gray-300 hover:text-red-500 transition-colors duration-300"
                    >
                      Проблема → Решение
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => smoothScroll('portfolio')}
                      className="text-gray-300 hover:text-red-500 transition-colors duration-300"
                    >
                      Портфолио
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => smoothScroll('motion-design')}
                      className="text-gray-300 hover:text-red-500 transition-colors duration-300"
                    >
                      Моушн-дизайн
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => smoothScroll('results')}
                      className="text-gray-300 hover:text-red-500 transition-colors duration-300"
                    >
                      Результаты
                    </button>
                  </li>
                  <li>
                    <button 
                      onClick={() => smoothScroll('contact')}
                      className="text-gray-300 hover:text-red-500 transition-colors duration-300"
                    >
                      Контакты
                    </button>
                  </li>
                </ul>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="text-xl font-bold mb-4 text-white">Контакты</h3>
                <div className="space-y-2">
                  <p className="text-gray-300">
                    <span className="text-red-500">Телефон:</span>
                    <br />
                    <a 
                      href={`tel:${siteContent.phone.replace(/\s/g, '')}`}
                      className="hover:text-red-500 transition-colors duration-300"
                    >
                      {siteContent.phone}
                    </a>
                  </p>
                </div>
              </div>

              {/* Legal */}
              <div>
                <h3 className="text-xl font-bold mb-4 text-white">Правовая информация</h3>
                <div className="space-y-2">
                  <a 
                    href="https://telegra.ph/Politika-konfidencialnosti-07-29-14"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-gray-300 hover:text-red-500 transition-colors duration-300"
                  >
                    Политика конфиденциальности
                  </a>
                </div>
              </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-white/10 mt-8 pt-8 text-center">
              <p className="text-gray-400 text-sm">
                © 2025 Эрнест. Все работы защищены авторским правом. Копирование запрещено.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-xl w-full max-w-md shadow-2xl border border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div className="flex items-center gap-3">
                <Lock className="w-6 h-6 text-red-500" />
                <h3 className="text-xl font-bold text-white">Вход в админ панель</h3>
              </div>
              <button
                onClick={closeLoginModal}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Логин
                </label>
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                  placeholder="Введите логин"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Пароль
                </label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                  placeholder="Введите пароль"
                  required
                />
              </div>

              {loginError && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 text-sm">{loginError}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Lock className="w-5 h-5" />
                  Войти
                </button>
                <button
                  type="button"
                  onClick={closeLoginModal}
                  className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

interface AdminRouteProps {
  works: UIWork[];
  setWorks: (works: UIWork[]) => void;
  siteContent: UISiteContent;
  setSiteContent: (content: UISiteContent) => void;
  isSupabaseConnected: boolean;
}

function AdminRoute({ works, setWorks, siteContent, setSiteContent, isSupabaseConnected }: AdminRouteProps) {
  const navigate = useNavigate();

  return (
    <AdminPanel
      isOpen={true}
      onClose={() => navigate('/')}
      works={works}
      onUpdateWorks={setWorks}
      siteContent={siteContent}
      onUpdateSiteContent={setSiteContent}
      isSupabaseConnected={isSupabaseConnected}
    />
  );
}

function App() {
  const [globalWorks, setGlobalWorks] = useState<UIWork[]>([]);
  const [globalSiteContent, setGlobalSiteContent] = useState<UISiteContent>({
    heroTitle: 'Продающий дизайн карточек',
    heroSubtitle: 'для Wildberries и Ozon',
    heroDescription: 'Помогаю товарам выделяться на фоне конкурентов и продавать больше за счёт сильного визуала и анимации',
    aboutTitle: 'Кто я',
    aboutDescription: 'Дизайнер с 3+ годами опыта в создании продающих карточек товаров для маркетплейсов. Специализируюсь на Wildberries и Ozon, создал более 500+ успешных дизайнов.\n\nМой подход — не просто красивая картинка, а инструмент продаж. Каждый элемент дизайна работает на конверсию и выделение товара среди конкурентов.',
    phone: '+7 978 070 06 27',
    telegram: 'https://t.me/ernestdesignn',
    vk: 'https://vk.com/ernestdesigner',
    instagram: 'https://www.instagram.com/ernest00079?igsh=MWJpZHZna3ZvMmljMw==',
    youtube: 'https://www.youtube.com/@Ernest-s8y'
  });
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Проверка подключения к Supabase и загрузка данных
  useEffect(() => {
    const loadData = async () => {
      try {
        // Проверяем подключение к Supabase
        if (supabase) {
          const { data, error } = await supabase.from('portfolio_works').select('count').limit(1);
          
          if (!error) {
            console.log('✅ Supabase подключен успешно');
            setIsSupabaseConnected(true);
            
            // Загружаем данные из Supabase
            const [worksData, contentData] = await Promise.all([
              portfolioService.getWorks(),
              contentService.getSiteContent()
            ]);
            
            if (worksData.length > 0) {
              setGlobalWorks(worksData.map(convertWorkToUI));
            } else {
              // Если в базе нет данных, используем данные по умолчанию
              setGlobalWorks(portfolioData.map(convertWorkToUI));
            }
            
            if (contentData) {
              setGlobalSiteContent(convertContentToUI(contentData));
            }
          } else {
            throw error;
          }
        } else {
          console.log('⚠️ Supabase не настроен, используем локальные данные');
          setIsSupabaseConnected(false);
          
          // Загружаем данные из localStorage или используем данные по умолчанию
          try {
            const savedWorks = localStorage.getItem('portfolio-works');
            const savedContent = localStorage.getItem('site-content');
            
            if (savedWorks) {
              setGlobalWorks(JSON.parse(savedWorks));
            } else {
              setGlobalWorks(portfolioData.map(convertWorkToUI));
            }
            
            if (savedContent) {
              setGlobalSiteContent(JSON.parse(savedContent));
            }
          } catch (localError) {
            console.error('Ошибка загрузки локальных данных:', localError);
            setGlobalWorks(portfolioData.map(convertWorkToUI));
          }
        }
      } catch (error) {
        console.log('⚠️ Supabase недоступен, используем локальные данные:', error);
        setIsSupabaseConnected(false);
        
        // Загружаем данные из localStorage или используем данные по умолчанию
        try {
          const savedWorks = localStorage.getItem('portfolio-works');
          const savedContent = localStorage.getItem('site-content');
          
          if (savedWorks) {
            setGlobalWorks(JSON.parse(savedWorks));
          } else {
            setGlobalWorks(portfolioData.map(convertWorkToUI));
          }
          
          if (savedContent) {
            setGlobalSiteContent(JSON.parse(savedContent));
          }
        } catch (localError) {
          console.error('Ошибка загрузки локальных данных:', localError);
          setGlobalWorks(portfolioData.map(convertWorkToUI));
        }
      } 
      finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Функции для обновления данных
  const handleUpdateWorks = async (newWorks: UIWork[]) => {
    setGlobalWorks(newWorks);
    
    if (!isSupabaseConnected) {
      // Сохраняем в localStorage
      try {
        localStorage.setItem('portfolio-works', JSON.stringify(newWorks));
        console.log('💾 Работы сохранены в localStorage');
      } catch (error) {
        console.error('Ошибка сохранения в localStorage:', error);
      }
    }
  };

  const handleUpdateSiteContent = async (newContent: UISiteContent) => {
    setGlobalSiteContent(newContent);
    
    if (!isSupabaseConnected) {
      // Сохраняем в localStorage
      try {
        localStorage.setItem('site-content', JSON.stringify(newContent));
        console.log('💾 Контент сохранен в localStorage');
      } catch (error) {
        console.error('Ошибка сохранения в localStorage:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Загрузка данных...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          <MainSite 
            works={globalWorks} 
            siteContent={globalSiteContent}
          />
        } 
      />
      <Route 
        path="/админ" 
        element={
          <AdminRoute 
            works={globalWorks}
            setWorks={handleUpdateWorks}
            siteContent={globalSiteContent}
            setSiteContent={handleUpdateSiteContent}
            isSupabaseConnected={isSupabaseConnected}
          />
        } 
      />
    </Routes>
  );
}

export default App;