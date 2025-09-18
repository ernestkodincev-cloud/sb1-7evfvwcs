import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// Проверяем наличие переменных окружения
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase переменные окружения не найдены. Работаем в локальном режиме.');
}

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface Work {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  fullimage: string;
  videoid?: string;
  isanimated: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SiteContent {
  id?: number;
  herotitle: string;
  herosubtitle: string;
  herodescription: string;
  abouttitle: string;
  aboutdescription: string;
  phone: string;
  telegram: string;
  vk: string;
  instagram: string;
  youtube: string;
  updated_at?: string;
}

// Функции для работы с портфолио
export const portfolioService = {
  // Получить все работы
  async getWorks(): Promise<Work[]> {
    try {
      if (!supabase) {
        console.log('📦 Supabase не подключен, возвращаем пустой массив');
        return [];
      }

      const { data, error } = await supabase
        .from('portfolio_works')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('Ошибка загрузки работ:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Ошибка подключения к базе данных:', error);
      return [];
    }
  },

  // Добавить новую работу
  async addWork(work: Omit<Work, 'id' | 'created_at' | 'updated_at'>): Promise<Work | null> {
    try {
      if (!supabase) {
        console.log('📦 Supabase не подключен, не можем добавить работу');
        return null;
      }

      const { data, error } = await supabase
        .from('portfolio_works')
        .insert([work])
        .select()
        .single();

      if (error) {
        console.error('Ошибка добавления работы:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Ошибка подключения к базе данных:', error);
      return null;
    }
  },

  // Обновить работу
  async updateWork(id: number, work: Partial<Work>): Promise<Work | null> {
    try {
      if (!supabase) {
        console.log('📦 Supabase не подключен, не можем обновить работу');
        return null;
      }

      const { data, error } = await supabase
        .from('portfolio_works')
        .update(work)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Ошибка обновления работы:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Ошибка подключения к базе данных:', error);
      return null;
    }
  },

  // Удалить работу
  async deleteWork(id: number): Promise<boolean> {
    try {
      if (!supabase) {
        console.log('📦 Supabase не подключен, не можем удалить работу');
        return false;
      }

      const { error } = await supabase
        .from('portfolio_works')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Ошибка удаления работы:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Ошибка подключения к базе данных:', error);
      return false;
    }
  }
};

// Функции для работы с контентом сайта
export const contentService = {
  // Получить контент сайта
  async getSiteContent(): Promise<SiteContent | null> {
    try {
      if (!supabase) {
        console.log('📦 Supabase не подключен, возвращаем null');
        return null;
      }

      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .maybeSingle();

      if (error) {
        console.error('Ошибка загрузки контента:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Ошибка подключения к базе данных:', error);
      return null;
    }
  },

  // Обновить контент сайта
  async updateSiteContent(content: SiteContent): Promise<SiteContent | null> {
    try {
      if (!supabase) {
        console.log('📦 Supabase не подключен, не можем обновить контент');
        return null;
      }

      const { data, error } = await supabase
        .from('site_content')
        .upsert([{ id: 1, ...content }])
        .select()
        .single();

      if (error) {
        console.error('Ошибка обновления контента:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Ошибка подключения к базе данных:', error);
      return null;
    }
  }
};