# HERO MERGE – LEGENDS AWAKEN (Giai đoạn 1)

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
