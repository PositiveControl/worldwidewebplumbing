# Pin npm packages by running ./bin/importmap

pin "application"
pin "@hotwired/turbo-rails", to: "turbo.min.js"
pin "@hotwired/stimulus", to: "stimulus.min.js"
pin "@hotwired/stimulus-loading", to: "stimulus-loading.js"
pin_all_from "app/javascript/controllers", under: "controllers"

# Phaser 3 game engine from CDN (ESM version)
pin "phaser", to: "https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.esm.js"

# Game modules - explicitly pinned
pin "game/config/game_config", to: "game/config/game_config.js"
pin "game/config/scoring_config", to: "game/config/scoring_config.js"
pin "game/config/platform_config", to: "game/config/platform_config.js"
pin "game/config/debug_config", to: "game/config/debug_config.js"
pin "game/config/enemy_config", to: "game/config/enemy_config.js"
pin "game/scenes/BootScene", to: "game/scenes/BootScene.js"
pin "game/scenes/MenuScene", to: "game/scenes/MenuScene.js"
pin "game/scenes/SavesScene", to: "game/scenes/SavesScene.js"
pin "game/scenes/LevelScene", to: "game/scenes/LevelScene.js"
pin "game/utils/SoundManager", to: "game/utils/SoundManager.js"
pin "game/utils/SeededRandom", to: "game/utils/SeededRandom.js"
pin "game/utils/CombatEntityHelper", to: "game/utils/CombatEntityHelper.js"
pin "game/utils/PathfinderValidator", to: "game/utils/PathfinderValidator.js"
pin "game/utils/SequentialPlatformPlacer", to: "game/utils/SequentialPlatformPlacer.js"
pin "game/utils/SequentialPlatformPlacer.test", to: "game/utils/SequentialPlatformPlacer.test.js"

# Generators
pin "game/generators/PlatformGenerator", to: "game/generators/PlatformGenerator.js"

# Entities
pin "game/entities/PlayerController", to: "game/entities/PlayerController.js"

# Managers
pin "game/managers/AnalyticsManager", to: "game/managers/AnalyticsManager.js"
pin "game/managers/CollectibleManager", to: "game/managers/CollectibleManager.js"
pin "game/managers/EnemyManager", to: "game/managers/EnemyManager.js"
pin "game/managers/LevelFlowManager", to: "game/managers/LevelFlowManager.js"
pin "game/managers/SkillInventoryManager", to: "game/managers/SkillInventoryManager.js"
pin "game/managers/CombatManager", to: "game/managers/CombatManager.js"
pin "game/managers/BossManager", to: "game/managers/BossManager.js"
pin "game/managers/WorldLayoutManager", to: "game/managers/WorldLayoutManager.js"

# Services & Factories
pin "game/services/PlatformPlacementService", to: "game/services/PlatformPlacementService.js"
pin "game/factories/PlatformPlacerFactory", to: "game/factories/PlatformPlacerFactory.js"

# UI
pin "game/ui/UIManager", to: "game/ui/UIManager.js"
pin "game/ui/CollectionLegendUI", to: "game/ui/CollectionLegendUI.js"
pin "game/ui/InteractionModal", to: "game/ui/InteractionModal.js"
pin "game/ui/TooltipManager", to: "game/ui/TooltipManager.js"
pin "game/ui/ContinueModal", to: "game/ui/ContinueModal.js"
pin "game/ui/LevelTransitionManager", to: "game/ui/LevelTransitionManager.js"

# Input
pin "game/input/InputController", to: "game/input/InputController.js"
