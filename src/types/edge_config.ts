export type EdgeConfig = {
  home: {
    power_by: string,
    footer_account_link: string
  },
  login: {
    type: string;
    portal_public_access: string;
    password_validation_char: string;
    session_cookies_expires: string;
    authenticate_with_clean_layout: string;
    geoname: string;
    require_register: string;
    domain_regexp_of_email_in_registration: string;
    show_complete_name_instead_of_login: string;
  };
  rooms: {
    disabled: string;
    rooms_description: string;
  };
  evaluation_idea: {
    show_evaluations_in_ideas: string;
  };
  features_activation: {
    multilanguage: string;
    abuse_reports: string;
    send_to_friend: string;
    google_translations: string;
  };
  votes: {
    allow_autovotes: string;
  };
  listings: {
    ideas_per_page: string;
    users_per_page: string;
    contents_per_cms_page: string;
    show_locations: string;
  };
  profile: {
    readonly_login_field_on_profile: string;
    readonly_name_and_last_name_profile: string;
    change_password_in_settings: string;
    readonly_location_on_profile: string;
  }
  contest: {
    contest_description: string;
  }
  misc: {
    idea_label_filter: string;
    other_filter: string;
  }
  backoffice: {
    comments_in_backoffice: string;
  }
  settings: {
    categories_as_radio_buttons: string;
  }
};
