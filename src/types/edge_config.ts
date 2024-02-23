export type EdgeConfig = {
  login: {
    type: string;
    portal_public_access: string;
    password_validation_char: string;
    session_cookies_expires: string;
    authenticate_with_clean_layout: string;
  };
  rooms: {
    disabled: string;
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
    show_locations: string;
  };
  profile: {
    readonly_login_field_on_profile: string,
    readonly_name_and_last_name_profile: string,
    readonly_location_on_profile: string
  }
};
