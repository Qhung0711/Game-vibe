# HERO MERGE – LEGENDS AWAKEN (Giai đoạn 1 + 2)

Game Mobile RPG kết hợp **Merge + Idle + Auto Battle**, màn hình dọc 9:16, xây dựng bằng **Phaser 3 + JavaScript ES6 + Vite**, lưu game bằng **LocalStorage**, sẵn cấu hình **Capacitor** cho Android.

Toàn bộ hình ảnh (nhân vật chibi, quái, biểu tượng, phông nền) được **vẽ bằng code (Canvas2D)** lúc khởi động – không dùng tài nguyên có bản quyền, không dùng emoji.

## Chạy dự án

```bash
npm install
npm run dev        # mở http://localhost:5173 (hoặc IP LAN để thử trên điện thoại)
npm run build      # build production vào dist/
npm run preview    # chạy thử bản build
```

### Android (Capacitor)
```bash
npm run cap:add:android   # chỉ chạy lần đầu, tạo thư mục android/
npm run cap:sync          # build + đồng bộ web vào android/
npm run cap:open          # mở Android Studio để chạy/ký APK
```

## Cấu trúc thư mục

```
src/
  main.js              Khởi tạo Phaser, responsive, autosave
  style.css
  core/                config, EventBus, GameState (nguồn dữ liệu duy nhất), SceneKeys, platform
  scenes/              Boot, Nav (TopBar + NavBar), Home, Heroes, Battle, Dungeon, Shop
  heroes/              HeroArtist (vẽ chibi), HeroStats, HeroCollection, HeroProgression
  battle/              FormationSystem, EnemyFactory, BattleSimulator, BattleArena, BattleController
  systems/             Merge, Summon, Altar (nâng cấp), IdleIncome, Shop, Daily, Reward, Audio
  inventory/           InventorySystem
  ui/                  UIKit (Button, Text, Panel...), Modal, ScrollArea, TopBar, NavBar, Toast, HeroCard, các Modal
  data/                heroes, enemies, elements, items, shop, dungeons, progression, defaultPlayer
  assets/              TextureFactory, IconPainter, BackgroundPainter, canvasUtils
  utils/               SaveManager, deepFill, format, random, color
```

## Tính năng Giai đoạn 1

| Màn hình | Nội dung |
|---|---|
| **HOME** | Avatar, cấp, EXP, Vàng, Kim cương · Đội hình trưng bày · Bàn hợp nhất 4×3 (kéo thả để di chuyển/đổi chỗ/hợp nhất) · Vàng nhàn rỗi mỗi 5 giây · Nút **Triệu hồi** (100 vàng), **Cuộn** (triệu hồi SR+), **Nâng cấp** Tế Đàn |
| **HEROES** | 10 anh hùng (R/SR/SSR, 5 nguyên tố) · Chi tiết: chỉ số, nâng cấp bằng vàng, dùng Bình EXP, vào/rời đội, đặt avatar · Tab Túi đồ |
| **BATTLE** | Xem đội địch & phần thưởng · Đội hình 5 vị trí (2 trước, 3 sau) · Tự động xếp · Trận đấu tự động có hoạt ảnh, tốc độ x1/x2/x3, bỏ qua |
| **DUNGEON** | Mỏ Vàng (3 lượt/ngày), Thử Thách Tri Thức (mở ở ải 3), Tháp Cổ Vô Tận (mở ở ải 5) |
| **SHOP** | Quà miễn phí mỗi ngày · Mua vàng, cuộn triệu hồi, bình kinh nghiệm |

Cài đặt (chạm avatar): đổi tên, bật/tắt âm thanh và rung, lưu ngay, xóa dữ liệu.

## Lưu game
- Key LocalStorage: `heromerge_legends_save_v1` (có `version` để nâng cấp cấu trúc sau này).
- Tự lưu sau mỗi thay đổi (gộp trong 0.6 giây), mỗi 15 giây, khi ẩn app/đóng tab.
- Save hỏng hoặc thiếu trường sẽ được kiểm tra và bổ sung từ dữ liệu mặc định.

## Responsive
- Chiều rộng logic cố định 720, chiều cao co giãn theo tỉ lệ màn hình (1180–1600) → không bị viền đen trên điện thoại dài 19.5:9/20:9.
- Hỗ trợ safe-area (tai thỏ), tự dựng lại bố cục khi đổi kích thước cửa sổ.
- Trên máy tính hiển thị dạng khung điện thoại ở giữa, hỗ trợ chuột và con lăn.

## Debug (chỉ khi `npm run dev`)
Trong console trình duyệt: `__HERO_MERGE__.GameState.player` để xem dữ liệu người chơi.

---

## Giai đoạn 2 – Đồ họa, nhân vật & hiệu ứng

### 6 hệ phái · 6 anh hùng khởi đầu
| Anh hùng | Hệ phái | Độ hiếm | Vũ khí / phong cách | Hào quang |
|---|---|---|---|---|
| Blaze Knight | WARRIOR | Rare | Đại kiếm lửa, giáp đỏ đen | Tàn lửa |
| Luna Witch | MAGE | Rare | Trượng trăng khuyết, váy tím, mũ phù thủy | Sao ma thuật |
| Sylvan | ARCHER | Common | Cung xanh dây leo, áo rừng, tai elf | Lá & ánh sáng |
| Shadow | ASSASSIN | Epic | Song đao, áo choàng đen, khăn che mặt | Khói bóng tối |
| Aegis | PALADIN | Legendary | Kiếm & khiên vàng, giáp thánh, mũ cánh | Ánh sáng thánh |
| Mortis | NECROMANCER | Mythic | Lưỡi hái, áo choàng tím đen | Linh hồn |

Mỗi anh hùng có bản vẽ riêng (`src/heroes/art/<id>.js`) – không dùng chung một mẫu rồi đổi màu.

### Hệ thống hình ảnh nhân vật
- Nhân vật được vẽ thành **từng bộ phận** (áo choàng, 2 chân, thân, đầu, 2 tay, vũ khí, khiên/cung) bằng Canvas2D, độ phân giải x2.
- `HeroRig` ghép bộ phận thành nhân vật động (cutout animation) theo khung xương chung `RigConfig.js`.
- Texture sinh ra mỗi anh hùng: `rig_<id>_*` (bộ phận), `hero_<id>` (sprite toàn thân), `portrait_<id>` (chân dung), `avatar_<id>` (avatar tròn).
- Animation (`src/heroes/rig/clips.js`): **Idle, Attack, Skill, Hit, Death, Summon** – riêng theo hệ phái.
- Hiệu ứng kỹ năng & đạn bay: `src/battle/fx/SkillFX.js`; hạt hào quang: `src/assets/AuraParticles.js`.

### Độ hiếm (5 cấp)
Common (xám) · Rare (xanh dương) · Epic (tím) · Legendary (vàng) · Mythic (đỏ).
Mỗi cấp có khung thẻ riêng (`ui/rarity/CardFrames.js`), ánh sáng riêng và hiệu ứng xuất hiện riêng (`ui/rarity/RarityFX.js`).

### UI mới
Hero Card, Hero Detail (sân khấu nhân vật + nút xem thử 6 animation), Hero Portrait, Rarity/Level/Star/Class Badge, Skill Icon, Equipment Icon (`ui/Badges.js`, `assets/EmblemPainter.js`).

### Tối ưu
- Mọi texture tạo **một lần** lúc khởi động và dùng lại; khung thẻ được cache theo kích thước.
- Animation nhân vật nội suy keyframe trong 1 hàm update/nhân vật (không tạo tween cho từng bộ phận); tự bỏ qua khi ẩn.
- Ô merge, thẻ danh sách dùng ảnh tĩnh (chân dung/sprite); chỉ HOME (tối đa 3), BATTLE và Hero Detail dùng nhân vật động.
- Trong trận, hạt hào quang chỉ bật cho tối đa 3 anh hùng.

### Lưu game
Save Giai đoạn 1 (version 1) được **tự động chuyển đổi** sang anh hùng mới (gộp bản trùng, giữ cấp/sao cao nhất, cập nhật đội hình, bàn merge, avatar).

### Công cụ xem trước đồ họa (dev)
Chạy `npm run dev` rồi mở `http://localhost:5173/art-preview.html` để xem toàn bộ 6 nhân vật và các khung hình animation mà không cần vào game.
