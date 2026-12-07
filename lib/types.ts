import type { WPImage } from "./img";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Dict = Record<string, any>;

export type PostSummary = {
  ID: number;
  title: string;
  post_title: string;
  post_name: string;
  post_type: string;
  link: string;
  date: string;
  date_iso: string;
  excerpt: string;
  thumb: WPImage | null;
  template: string;
  parent: number;
  acf: Dict;
  reading_time?: string;
  excerpt20?: string;
  excerpt80?: string;
  excerpt110?: string;
  excerpt130?: string;
  categories?: { name: string; link: string; slug: string }[];
  [k: string]: any;
};

export type CurrentPost = {
  ID: number;
  title: string;
  slug: string;
  type: string;
  link: string;
  content: string;
  excerpt: string;
  date: string;
  date_iso: string;
  modified: string;
  modified_iso: string;
  author: string;
  author_link: string;
  thumb: WPImage | null;
  thumb_caption: string;
  parent: number;
  template: string;
  reading_time: string;
};

export type RouteData = {
  status: number;
  redirect?: string;
  path: string;
  template: string;
  flags: {
    is_front_page: boolean;
    is_home: boolean;
    is_search: boolean;
    is_404: boolean;
    is_archive: boolean;
    is_category: boolean;
    is_tag: boolean;
    is_author: boolean;
    is_singular: boolean;
    is_page: boolean;
    is_single: boolean;
    is_blog_page: boolean;
    is_category_blog: boolean;
    is_page_blog: boolean;
  };
  search_query: string;
  paged: number;
  max_pages: number;
  queried: { type: string; name: string; slug: string; taxonomy: string; description: string } | null;
  body_class: string;
  post: CurrentPost | null;
  acf: Dict;
  home_id: number;
  site: { name: string; home: string; theme_uri: string; content_url: string; page_for_posts_title: string };
  options: Dict;
  menus: { primary?: string; footer?: string; mater_preserva?: string; regiao?: string };
  breadcrumb: string | null;
  blocks: Dict;
  seo: { head: string; json: Dict | null };
  head_extras: string;
  /** Trechos de outros plugins (Cookie Notice, CleanTalk...) impressos no wp_head / wp_footer */
  plugin_head?: string;
  plugin_footer?: string;
};
