Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Render dynamic PWA files from app/views/pwa/* (remember to link manifest in application.html.erb)
  # get "manifest" => "rails/pwa#manifest", as: :pwa_manifest
  # get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker

  # API routes
  namespace :api do
    # Game data endpoints
    get "game/config", to: "game#show_config"
    get "game/levels", to: "game#levels"
    get "game/levels/:id", to: "game#level"

    # Resume data endpoints
    get "resume/about", to: "resume#about"
    get "resume/experience", to: "resume#experience"
    get "resume/skills", to: "resume#skills"
    get "resume/projects", to: "resume#projects"

    # Analytics endpoints
    post "analytics/sessions", to: "analytics#create_session"
    get "analytics/sessions/:id", to: "analytics#show_session"
    patch "analytics/sessions/:id", to: "analytics#update_session"
    get "analytics/saves", to: "analytics#list_saves"
    post "analytics/events", to: "analytics#create_events_batch"
    post "analytics/event", to: "analytics#create_event"
  end

  # Game page
  get "game", to: "pages#game"

  # Defines the root path route ("/")
  root "pages#game"
end
