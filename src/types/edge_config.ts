export type EdgeConfig = {
  home: {
    title: string; // titulo de la plataforma
    subTitle: string; // tutulo del cliente
    description: string; // descri
    url: string; // url de la app
    image: string; //imagen de la metadata
    power_by: string; // true o false
    footer_account_link: string; //link
    footer_capterra: string; // true o false
  };
  login: {
    type: 'username' | 'email';
    sign_in_message: string;
    portal_public_access: string; // true o false
    password_validation_char: string; //%$#=
    session_cookies_expires: string; //8000
    authenticate_with_clean_layout: string; // true o false
    geoname: string; // true o false
    require_register: string; // true o false
    domain_regexp_of_email_in_registration: string; //@ideas4all.com
    show_complete_name_instead_of_login: string; // true o false
    force_user_to_change_password: string; // true o false
    make_all_fillable_fields_mandatory: string; // true o false
  };
  rooms: {
    disabled: string; // true o false
    rooms_description: string; // true o false
  };
  evaluation_idea: {
    show_evaluations_in_ideas: 'only_expert' | 'all_user' | 'only_authors';
  };
  features_activation: {
    multilanguage: string; // true o false
    abuse_reports: string; // true o false
    send_to_friend: string; // true o false
    google_translations: string; // true o false
    expert_area_disabled: string // true o false
  };
  votes: {
    allow_autovotes: string; // true o false
  };
  listings: {
    ideas_per_page: string; //8
    users_per_page: string; //8
    contents_per_cms_page: string; //8
    show_locations: string; // true o false
  };
  profile: {
    readonly_login_field_on_profile: string; // true o false
    readonly_name_and_last_name_profile: string; // true o false
    change_password_in_settings: string; // true o false
    readonly_location_on_profile: string; // true o false
    anonymize_users: string; // true o false
  };
  contest: {
    contest_description: string; // true o false
  };
  misc: {
    idea_label_filter: string; // true o false
    other_filter: string; // true o false
  };
  backoffice: {
    comments_in_backoffice: string; // true o false
  };
  settings: {
    categories_as_radio_buttons: string; // true o false
    frequency_notification_with_activity: string; //monthly o weekly
  };
  cms: {
    pages_have_a_clean_layout: string; // true o false
    innovation_portal_level: string; // true o false
    cms_page_level_public_access: string; // true o false
    repositorios: string; // true o false
    repositories_public_access: string; // true o false
    repository_intermediate_page: string; // true o false
  };

  ceo: {
    release_date: string; //date
  };

  abstract: {
    allow_construct_on_ideas: string; // true o false
    reception_of_ideas: 'allow_open_ideas_reception' | 'allow_ideas_only_inside_concurso'
  }
};
