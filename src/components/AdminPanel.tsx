import React, { useState, useEffect } from 'react';
import { X, Plus, Edit, Trash2, Save, Eye, EyeOff, Upload, Image, Video, Settings, User, Phone, MessageCircle, Instagram, Youtube } from 'lucide-react';

interface UIWork {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  fullImage: string;
  videoId?: string;
  isAnimated: boolean;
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

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  works: UIWork[];
  onUpdateWorks: (works: UIWork[]) => void;
  siteContent: UISiteContent;
  onUpdateSiteContent: (content: UISiteContent) => void;
  isSupabaseConnected: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  works,
  onUpdateWorks,
  siteContent,
  onUpdateSiteContent,
  isSupabaseConnected
}) => {
  const [activeTab, setActiveTab] = useState<'works' | 'content'>('works');
  const [editingWork, setEditingWork] = useState<UIWork | null>(null);
  const [newWork, setNewWork] = useState<Partial<UIWork>>({
    title: '',
    description: '',
    thumbnail: '',
    fullImage: '',
    videoId: '',
    isAnimated: false
  });
  const [contentForm, setContentForm] = useState<UISiteContent>(siteContent);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'static' | 'animated'>('all');
  const [showPreview, setShowPreview] = useState<number | null>(null);

  useEffect(() => {
    setContentForm(siteContent);
  }, [siteContent]);

  // Фильтрация работ
  const filteredWorks = works.filter(work => {
    const matchesSearch = work.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         work.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'static' && !work.isAnimated) ||
                         (filterType === 'animated' && work.isAnimated);
    return matchesSearch && matchesFilter;
  });

  const handleAddWork = () => {
    if (!newWork.title || !newWork.thumbnail) {
      alert('Заполните обязательные поля: название и превью изображение');
      return;
    }

    const handleAddWorkAsync = async () => {
      try {
        const workData = {
          title: newWork.title || '',
          description: newWork.description || '',
          thumbnail: newWork.thumbnail || '',
          fullImage: newWork.fullImage || newWork.thumbnail || '',
          videoId: newWork.videoId,
          isAnimated: newWork.isAnimated || false
        };

        if (isSupabaseConnected) {
          // Добавляем в Supabase
          const { portfolioService } = await import('../lib/supabase');
          const convertWorkFromUI = (work: Partial<UIWork>) => ({
            title: work.title || '',
            description: work.description || '',
            thumbnail: work.thumbnail || '',
            fullimage: work.fullImage || work.thumbnail || '',
            videoid: work.videoId || null,
            isanimated: work.isAnimated || false
          });
          
          const result = await portfolioService.addWork(convertWorkFromUI(workData));
          if (result) {
            // Перезагружаем все работы из базы
            const allWorks = await portfolioService.getWorks();
            const convertWorkToUI = (work: any): UIWork => ({
              id: work.id,
              title: work.title,
              description: work.description,
              thumbnail: work.thumbnail,
              fullImage: work.fullimage,
              videoId: work.videoid,
              isAnimated: work.isanimated
            });
            onUpdateWorks(allWorks.map(convertWorkToUI));
            alert('Работа успешно добавлена в базу данных! Изменения сохранены навсегда.');
          } else {
            throw new Error('Не удалось добавить работу в базу данных');
          }
        } else {
          // Локальное сохранение
          const work: UIWork = {
            id: Math.max(...works.map(w => w.id), 0) + 1,
            ...workData
          };
          onUpdateWorks([...works, work]);
          alert('Работа добавлена локально. Подключите Supabase для глобального сохранения.');
        }

        setNewWork({
          title: '',
          description: '',
          thumbnail: '',
          fullImage: '',
          videoId: '',
          isAnimated: false
        });
      } catch (error) {
        console.error('Ошибка добавления работы:', error);
        alert('Ошибка при добавлении работы. Попробуйте еще раз.');
      }
    };

    handleAddWorkAsync();
  };

  const handleEditWork = (work: UIWork) => {
    setEditingWork({ ...work });
  };

  const handleSaveEdit = () => {
    if (!editingWork) return;

    if (!editingWork.title || !editingWork.thumbnail) {
      alert('Заполните обязательные поля: название и превью изображение');
      return;
    }

    const handleSaveEditAsync = async () => {
      try {
        if (isSupabaseConnected) {
          // Обновляем в Supabase
          const { portfolioService } = await import('../lib/supabase');
          const convertWorkFromUI = (work: UIWork) => ({
            title: work.title,
            description: work.description,
            thumbnail: work.thumbnail,
            fullimage: work.fullImage,
            videoid: work.videoId || null,
            isanimated: work.isAnimated
          });
          
          const result = await portfolioService.updateWork(editingWork.id, convertWorkFromUI(editingWork));
          if (result) {
            // Перезагружаем все работы из базы
            const allWorks = await portfolioService.getWorks();
            const convertWorkToUI = (work: any): UIWork => ({
              id: work.id,
              title: work.title,
              description: work.description,
              thumbnail: work.thumbnail,
              fullImage: work.fullimage,
              videoId: work.videoid,
              isAnimated: work.isanimated
            });
            onUpdateWorks(allWorks.map(convertWorkToUI));
            alert('Изменения сохранены в базе данных навсегда!');
          } else {
            throw new Error('Не удалось обновить работу в базе данных');
          }
        } else {
          // Локальное обновление
          const updatedWorks = works.map(w => 
            w.id === editingWork.id ? editingWork : w
          );
          onUpdateWorks(updatedWorks);
          alert('Изменения сохранены локально. Подключите Supabase для глобального сохранения.');
        }

        setEditingWork(null);
      } catch (error) {
        console.error('Ошибка обновления работы:', error);
        alert('Ошибка при сохранении изменений. Попробуйте еще раз.');
      }
    };

    handleSaveEditAsync();
  };

  const handleDeleteWork = (id: number) => {
    if (confirm('Вы уверены, что хотите удалить эту работу? Это действие нельзя отменить.')) {
      const handleDeleteWorkAsync = async () => {
        try {
          if (isSupabaseConnected) {
            // Удаляем из Supabase
            const { portfolioService } = await import('../lib/supabase');
            const success = await portfolioService.deleteWork(id);
            if (success) {
              // Перезагружаем все работы из базы
              const allWorks = await portfolioService.getWorks();
              const convertWorkToUI = (work: any): UIWork => ({
                id: work.id,
                title: work.title,
                description: work.description,
                thumbnail: work.thumbnail,
                fullImage: work.fullimage,
                videoId: work.videoid,
                isAnimated: work.isanimated
              });
              onUpdateWorks(allWorks.map(convertWorkToUI));
              alert('Работа удалена из базы данных навсегда!');
            } else {
              throw new Error('Не удалось удалить работу из базы данных');
            }
          } else {
            // Локальное удаление
            onUpdateWorks(works.filter(w => w.id !== id));
            alert('Работа удалена локально. Подключите Supabase для глобального сохранения.');
          }
        } catch (error) {
          console.error('Ошибка удаления работы:', error);
          alert('Ошибка при удалении работы. Попробуйте еще раз.');
        }
      };

      handleDeleteWorkAsync();
    }
  };

  const handleSaveContent = () => {
    if (!contentForm.heroTitle || !contentForm.phone) {
      alert('Заполните обязательные поля: заголовок и телефон');
      return;
    }
    
    const handleSaveContentAsync = async () => {
      try {
        if (isSupabaseConnected) {
          // Сохраняем в Supabase
          const { contentService } = await import('../lib/supabase');
          const convertContentFromUI = (content: UISiteContent) => ({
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
          
          const result = await contentService.updateSiteContent(convertContentFromUI(contentForm));
          if (result) {
            onUpdateSiteContent(contentForm);
            alert('Контент сайта сохранен в базе данных навсегда!');
          } else {
            throw new Error('Не удалось сохранить контент в базе данных');
          }
        } else {
          // Локальное сохранение
          onUpdateSiteContent(contentForm);
          alert('Контент сохранен локально. Подключите Supabase для глобального сохранения.');
        }
      } catch (error) {
        console.error('Ошибка сохранения контента:', error);
        alert('Ошибка при сохранении контента. Попробуйте еще раз.');
      }
    };

    handleSaveContentAsync();
  };

  const resetForm = () => {
    setNewWork({
      title: '',
      description: '',
      thumbnail: '',
      fullImage: '',
      videoId: '',
      isAnimated: false
    });
    setEditingWork(null);
  };

  const duplicateWork = (work: UIWork) => {
    const duplicatedWork: UIWork = {
      ...work,
      id: Math.max(...works.map(w => w.id), 0) + 1,
      title: `${work.title} (копия)`
    };
    onUpdateWorks([...works, duplicatedWork]);
    alert('Работа скопирована и сохранена навсегда! Изменения применены на сайте.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-xl w-full max-w-7xl h-[95vh] flex flex-col shadow-2xl border border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-800 rounded-t-xl">
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-red-500" />
            <div>
              <h2 className="text-2xl font-bold text-white">Админ панель</h2>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-400">Управление контентом сайта</p>
                <div className={`w-2 h-2 rounded-full ${isSupabaseConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                <span className={`text-xs ${isSupabaseConnected ? 'text-green-400' : 'text-yellow-400'}`}>
                  {isSupabaseConnected ? 'База данных подключена' : 'Локальный режим'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-400">
              Всего работ: <span className="text-white font-semibold">{works.length}</span>
            </div>
            {!isSupabaseConnected && (
              <div className="text-xs text-yellow-400 bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/30">
                ⚠️ Подключите Supabase для глобального сохранения
              </div>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700 bg-gray-800">
          <button
            onClick={() => setActiveTab('works')}
            className={`px-6 py-4 font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'works'
                ? 'text-red-500 border-b-2 border-red-500 bg-gray-900'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <Image className="w-5 h-5" />
            Управление работами
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
              {works.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('content')}
            className={`px-6 py-4 font-medium transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'content'
                ? 'text-red-500 border-b-2 border-red-500 bg-gray-900'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <User className="w-5 h-5" />
            Контент сайта
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'works' ? (
            <div className="h-full flex">
              {/* Works List */}
              <div className="w-1/2 border-r border-gray-700 overflow-y-auto bg-gray-850">
                <div className="p-6">
                  {/* Search and Filter */}
                  <div className="mb-6 space-y-4">
                    <div>
                      <input
                        type="text"
                        placeholder="Поиск работ..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-red-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setFilterType('all')}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          filterType === 'all' 
                            ? 'bg-red-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        Все ({works.length})
                      </button>
                      <button
                        onClick={() => setFilterType('static')}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          filterType === 'static' 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        Статичные ({works.filter(w => !w.isAnimated).length})
                      </button>
                      <button
                        onClick={() => setFilterType('animated')}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          filterType === 'animated' 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        Анимированные ({works.filter(w => w.isAnimated).length})
                      </button>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-4">
                    Найдено работ: {filteredWorks.length}
                  </h3>
                  
                  <div className="space-y-3">
                    {filteredWorks.map((work) => (
                      <div
                        key={work.id}
                        className="bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors border border-gray-700"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <img
                              src={work.thumbnail}
                              alt={work.title}
                              className="w-16 h-20 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => setShowPreview(showPreview === work.id ? null : work.id)}
                            />
                            {work.isAnimated && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded">
                                <Video className="w-6 h-6 text-white" />
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <h4 className="font-medium text-white mb-1">{work.title}</h4>
                            <p className="text-sm text-gray-400 mb-2 line-clamp-2">{work.description}</p>
                            <div className="flex items-center gap-2">
                              {work.isAnimated ? (
                                <Video className="w-4 h-4 text-blue-400" />
                              ) : (
                                <Image className="w-4 h-4 text-green-400" />
                              )}
                              <span className="text-xs text-gray-500">
                                {work.isAnimated ? 'Анимация' : 'Статичная'}
                              </span>
                              <span className="text-xs text-gray-600">ID: {work.id}</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => setShowPreview(showPreview === work.id ? null : work.id)}
                              className="p-2 hover:bg-gray-700 rounded transition-colors"
                              title="Предпросмотр"
                            >
                              {showPreview === work.id ? (
                                <EyeOff className="w-4 h-4 text-gray-400" />
                              ) : (
                                <Eye className="w-4 h-4 text-gray-400" />
                              )}
                            </button>
                            <button
                              onClick={() => handleEditWork(work)}
                              className="p-2 hover:bg-gray-700 rounded transition-colors"
                              title="Редактировать"
                            >
                              <Edit className="w-4 h-4 text-blue-400" />
                            </button>
                            <button
                              onClick={() => duplicateWork(work)}
                              className="p-2 hover:bg-gray-700 rounded transition-colors"
                              title="Дублировать"
                            >
                              <Plus className="w-4 h-4 text-green-400" />
                            </button>
                            <button
                              onClick={() => handleDeleteWork(work.id)}
                              className="p-2 hover:bg-gray-700 rounded transition-colors"
                              title="Удалить"
                            >
                              <Trash2 className="w-4 h-4 text-red-400" />
                            </button>
                          </div>
                        </div>
                        
                        {/* Preview */}
                        {showPreview === work.id && (
                          <div className="mt-4 p-4 bg-gray-900 rounded-lg border border-gray-600">
                            <h5 className="text-white font-medium mb-2">Предпросмотр:</h5>
                            {work.isAnimated ? (
                              <iframe
                                src={work.fullImage}
                                className="w-full h-48 rounded"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              ></iframe>
                            ) : (
                              <img
                                src={work.fullImage}
                                alt={work.title}
                                className="w-full h-48 object-cover rounded"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {filteredWorks.length === 0 && (
                      <div className="text-center py-12">
                        <Image className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Работы не найдены</p>
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            className="text-red-500 hover:text-red-400 mt-2"
                          >
                            Очистить поиск
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Add/Edit Form */}
              <div className="w-1/2 overflow-y-auto bg-gray-900">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">
                      {editingWork ? 'Редактировать работу' : 'Добавить новую работу'}
                    </h3>
                    {(editingWork || newWork.title) && (
                      <button
                        onClick={resetForm}
                        className="text-gray-400 hover:text-white transition-colors"
                      >
                        Очистить форму
                      </button>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Название работы *
                      </label>
                      <input
                        type="text"
                        value={editingWork ? editingWork.title : newWork.title}
                        onChange={(e) => {
                          if (editingWork) {
                            setEditingWork({ ...editingWork, title: e.target.value });
                          } else {
                            setNewWork({ ...newWork, title: e.target.value });
                          }
                        }}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="Например: Дизайн карточки товара для WB"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Описание работы
                      </label>
                      <textarea
                        value={editingWork ? editingWork.description : newWork.description}
                        onChange={(e) => {
                          if (editingWork) {
                            setEditingWork({ ...editingWork, description: e.target.value });
                          } else {
                            setNewWork({ ...newWork, description: e.target.value });
                          }
                        }}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors h-24 resize-none"
                        placeholder="Краткое описание работы и её особенностей"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Превью изображение (URL) *
                      </label>
                      <input
                        type="url"
                        value={editingWork ? editingWork.thumbnail : newWork.thumbnail}
                        onChange={(e) => {
                          if (editingWork) {
                            setEditingWork({ ...editingWork, thumbnail: e.target.value });
                          } else {
                            setNewWork({ ...newWork, thumbnail: e.target.value });
                          }
                        }}
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="https://example.com/image.jpg"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Рекомендуемое соотношение сторон: 3:4
                      </p>
                    </div>

                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                      <label className="flex items-center gap-3 text-sm font-medium text-gray-300 mb-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingWork ? editingWork.isAnimated : newWork.isAnimated}
                          onChange={(e) => {
                            if (editingWork) {
                              setEditingWork({ ...editingWork, isAnimated: e.target.checked });
                            } else {
                              setNewWork({ ...newWork, isAnimated: e.target.checked });
                            }
                          }}
                          className="w-4 h-4 text-red-500 bg-gray-700 border-gray-600 rounded focus:ring-red-500"
                        />
                        <Video className="w-5 h-5 text-blue-400" />
                        Анимированная работа (видео)
                      </label>
                      
                      {(editingWork?.isAnimated || newWork.isAnimated) ? (
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            YouTube Video ID или URL
                          </label>
                          <input
                            type="text"
                            value={editingWork ? (editingWork.videoId || editingWork.fullImage) : (newWork.videoId || newWork.fullImage)}
                            onChange={(e) => {
                              const value = e.target.value;
                              // Извлекаем video ID из разных форматов YouTube URL
                              let videoId = value;
                              if (value.includes('youtube.com/watch?v=')) {
                                videoId = value.split('v=')[1]?.split('&')[0] || value;
                              } else if (value.includes('youtu.be/')) {
                                videoId = value.split('youtu.be/')[1]?.split('?')[0] || value;
                              } else if (value.includes('youtube.com/embed/')) {
                                videoId = value.split('embed/')[1]?.split('?')[0] || value;
                              }
                              
                              if (editingWork) {
                                setEditingWork({ 
                                  ...editingWork, 
                                  videoId: videoId,
                                  fullImage: `https://www.youtube.com/embed/${videoId}`
                                });
                              } else {
                                setNewWork({ 
                                  ...newWork, 
                                  videoId: videoId,
                                  fullImage: `https://www.youtube.com/embed/${videoId}`
                                });
                              }
                            }}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                            placeholder="dQw4w9WgXcQ или https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Можно вставить Video ID или любую ссылку на YouTube видео
                          </p>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Полное изображение (URL)
                          </label>
                          <input
                            type="url"
                            value={editingWork ? editingWork.fullImage : newWork.fullImage}
                            onChange={(e) => {
                              if (editingWork) {
                                setEditingWork({ ...editingWork, fullImage: e.target.value });
                              } else {
                                setNewWork({ ...newWork, fullImage: e.target.value });
                              }
                            }}
                            className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                            placeholder="https://example.com/full-image.jpg (оставьте пустым для использования превью)"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Если не указано, будет использовано превью изображение
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-6 border-t border-gray-700">
                      {editingWork ? (
                        <>
                          <button
                            onClick={handleSaveEdit}
                            className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
                          >
                            <Save className="w-5 h-5" />
                            Сохранить изменения
                          </button>
                          <button
                            onClick={() => setEditingWork(null)}
                            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium"
                          >
                            Отмена
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={handleAddWork}
                          className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium"
                        >
                          <Plus className="w-5 h-5" />
                          Добавить работу
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 overflow-y-auto bg-gray-900 h-full">
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <Settings className="w-8 h-8 text-red-500" />
                Редактирование контента сайта
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-8">
                {/* Hero Section */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h4 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-red-500" />
                    Главный блок
                  </h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Заголовок *
                      </label>
                      <input
                        type="text"
                        value={contentForm.heroTitle}
                        onChange={(e) => setContentForm({ ...contentForm, heroTitle: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="Продающий дизайн карточек"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Подзаголовок
                      </label>
                      <input
                        type="text"
                        value={contentForm.heroSubtitle}
                        onChange={(e) => setContentForm({ ...contentForm, heroSubtitle: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="для Wildberries и Ozon"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Описание
                      </label>
                      <textarea
                        value={contentForm.heroDescription}
                        onChange={(e) => setContentForm({ ...contentForm, heroDescription: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors h-24 resize-none"
                        placeholder="Краткое описание ваших услуг"
                      />
                    </div>
                  </div>
                </div>

                {/* About Section */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                  <h4 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-500" />
                    Блок "Кто я"
                  </h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Заголовок
                      </label>
                      <input
                        type="text"
                        value={contentForm.aboutTitle}
                        onChange={(e) => setContentForm({ ...contentForm, aboutTitle: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="Кто я"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Описание
                      </label>
                      <textarea
                        value={contentForm.aboutDescription}
                        onChange={(e) => setContentForm({ ...contentForm, aboutDescription: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors h-32 resize-none"
                        placeholder="Расскажите о себе и своем опыте"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Используйте \n\n для разделения абзацев
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 lg:col-span-2">
                  <h4 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                    <Phone className="w-5 h-5 text-green-500" />
                    Контактная информация
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Телефон *
                      </label>
                      <input
                        type="tel"
                        value={contentForm.phone}
                        onChange={(e) => setContentForm({ ...contentForm, phone: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="+7 978 070 06 27"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <MessageCircle className="w-4 h-4" />
                        Telegram
                      </label>
                      <input
                        type="url"
                        value={contentForm.telegram}
                        onChange={(e) => setContentForm({ ...contentForm, telegram: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="https://t.me/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        ВКонтакте
                      </label>
                      <input
                        type="url"
                        value={contentForm.vk}
                        onChange={(e) => setContentForm({ ...contentForm, vk: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="https://vk.com/username"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <Instagram className="w-4 h-4" />
                        Instagram
                      </label>
                      <input
                        type="url"
                        value={contentForm.instagram}
                        onChange={(e) => setContentForm({ ...contentForm, instagram: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="https://www.instagram.com/username"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                        <Youtube className="w-4 h-4" />
                        YouTube
                      </label>
                      <input
                        type="url"
                        value={contentForm.youtube}
                        onChange={(e) => setContentForm({ ...contentForm, youtube: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none transition-colors"
                        placeholder="https://www.youtube.com/@username"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center pb-8">
                <button
                  onClick={handleSaveContent}
                  className="flex items-center gap-3 px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium text-lg shadow-lg"
                >
                  <Save className="w-6 h-6" />
                  Сохранить все изменения
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};