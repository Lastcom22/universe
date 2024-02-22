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
    language_default: string;
    abuse_reports: string;
    send_to_friend: string;
    google_translations: string;
  };
  votes: {
    allow_votes: string;
  };
  listings: {
    ideas_per_page: string;
    users_per_page: string;
    show_locations: string;
  };
};
