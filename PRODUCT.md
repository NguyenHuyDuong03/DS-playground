# Product

## Register

product

## Users

Designer và frontend dev trong team của holoworks. Họ dựng nhanh bố cục màn hình từ chính các
component thật của team (`src/components/ui`), chỉnh variant/props, rồi lưu hoặc xuất HTML để bàn
với nhau. Họ dùng trên laptop/màn hình desktop trong giờ làm việc, thường mở song song với Figma
và editor code, nên đã quen với các công cụ thiết kế chuyên nghiệp.

## Product Purpose

DS Playground là nơi "chơi" với design system: kéo thả component thật lên canvas, xếp theo
Auto Layout đúng rule của DESIGN.md (bước khoảng cách 4/8/12/16/24px, One-Card-Deep), chỉnh
props ở dock, xem trên khung Desktop/Tablet/Mobile, rồi lưu/xuất. Thành công là khi người dùng
dựng một màn hình đúng chuẩn mà không phải viết code, và kết quả giống hệt khi code thật.

## Brand Personality

Chính xác, điềm tĩnh, tinh tế. Công cụ lùi lại phía sau để canvas và component của team là
trung tâm. Tham chiếu: Figma (canvas là trung tâm, panel mỏng và dày thông tin mà vẫn thoáng),
Linear (chữ sắc nét, viền hairline, chuyển động nhanh và tiết chế), Framer (cảm giác hiện đại,
bo góc mềm vừa phải), Webflow (panel thuộc tính chia nhóm chặt chẽ, mật độ cao cho người dùng
chuyên).

## Anti-references

- Giao diện "vibe code": dashboard shadcn mặc định, nút rời rạc, khoảng trắng tùy tiện, mọi thứ
  bọc trong card.
- Form to và thưa như trang đăng ký; field cao, label lớn trong panel thuộc tính.
- Trang trí không mang thông tin: gradient, glassmorphism, icon màu mè, chuyển động phô diễn.
- Chrome của editor lấn át canvas (màu đậm, viền dày, đổ bóng nặng).

## Design Principles

1. **Canvas là nhân vật chính.** Chrome dùng màu trung tính, viền hairline; màu nhấn chỉ cho
   hành động chính, lựa chọn hiện tại và trạng thái.
2. **Dày thông tin nhưng gọn gàng.** Mật độ như công cụ chuyên nghiệp, nhịp khoảng cách đều,
   căn thẳng hàng tuyệt đối.
3. **Thực hành điều mình rao giảng.** Chrome dùng chính component và token của team, theo đúng
   rule bố cục mà Playground áp cho người dùng.
4. **Trạng thái luôn rõ ràng.** Đã lưu hay chưa, đang chọn gì, đang xem khung nào: nhìn là biết.
5. **Quen thuộc hơn lạ lẫm.** Dùng mẫu tương tác chuẩn của công cụ thiết kế (toolbar, inspector,
   phím tắt), không tự chế cho có cá tính.

## Accessibility & Inclusion

WCAG 2.2 AA: tương phản chữ ≥ 4.5:1 (kể cả chữ phụ), focus ring rõ ràng, thao tác được bằng bàn
phím, mọi icon-button có nhãn. Tôn trọng `prefers-reduced-motion`. Hỗ trợ theme sáng và tối
(có nút chuyển), không truyền tải trạng thái chỉ bằng màu.
