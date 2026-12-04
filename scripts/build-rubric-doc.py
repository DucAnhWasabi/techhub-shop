from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUTPUT = "Bảng tự đánh giá cho Rubrik.docx"

# Mức 0: chưa có bằng chứng chạy. 1/2: mới có bằng chứng một phần.
# Tài liệu source, diagram và cấu hình không tự chứng minh runtime.
rows = [
    ("Đăng nhập mạng xã hội Google và Facebook", "0", "OAuth có cấu hình trong source; chưa có bằng chứng callback đăng nhập thành công cho cả hai nhà cung cấp.", "Ảnh đăng nhập thành công từng provider và trang tài khoản sau callback."),
    ("Xem hồ sơ khách hàng", "1/2", "Ảnh trang hồ sơ sau đăng nhập đã được cung cấp trong trao đổi; chưa lưu vào gói nộp.", "Lưu ảnh hồ sơ tại bonus/evidence/customer-profile.png."),
    ("Đổi mật khẩu", "0", "Chưa có bằng chứng đổi mật khẩu rồi đăng nhập lại bằng mật khẩu mới.", "Quay thao tác đổi mật khẩu và phiên đăng nhập mới."),
    ("Khôi phục mật khẩu qua email bằng mã xác thực", "1/2", "Người dùng xác nhận lỗi gửi email khôi phục đã sửa; chưa có ảnh email/mã và xác thực hoàn tất trong gói.", "Ảnh email chứa mã và trang xác nhận đổi mật khẩu."),
    ("Quản lý nhiều địa chỉ giao hàng", "1/2", "Ảnh hồ sơ cho thấy nhiều địa chỉ và địa chỉ mặc định; chưa lưu ảnh vào gói.", "Lưu ảnh thêm/sửa/đặt mặc định địa chỉ tại bonus/evidence/customer-addresses.png."),
    ("Lịch sử mua hàng", "0", "Chưa có bằng chứng đơn đã thanh toán xuất hiện trong lịch sử đúng tài khoản.", "Ảnh danh sách đơn sau một giao dịch thử."),
    ("Chi tiết đơn và lịch sử trạng thái mới nhất trước", "0", "Chưa có bằng chứng runtime về chi tiết và thứ tự lịch sử trạng thái.", "Ảnh chi tiết đơn có nhiều mốc trạng thái."),
    ("Landing page: sản phẩm mới, bán chạy và ít nhất 3 danh mục", "1/2", "Ảnh trang chủ Vercel cho thấy landing page và sản phẩm mới; chưa có ảnh chứng minh Best Sellers cùng 3 danh mục.", "Lưu ảnh toàn trang tại bonus/evidence/landing.png."),
    ("Danh mục/catalog: tên, giá, ảnh, mô tả ngắn", "1/2", "Ảnh catalog do người dùng cung cấp hiển thị tên, giá và mô tả; ảnh sản phẩm khi đó là placeholder.", "Chụp lại catalog với ảnh tải thành công tại bonus/evidence/catalog.png."),
    ("Danh sách sản phẩm hỗ trợ grid/list", "0", "Ảnh đã có chỉ xác nhận một dạng lưới; chưa có bằng chứng chuyển đổi grid/list.", "Chụp cả hai cách hiển thị catalog."),
    ("Phân trang sản phẩm ở mọi danh sách, kể cả chỉ một trang", "0", "Chưa có ảnh kiểm tra phân trang ở mọi trang danh sách.", "Chụp từng danh sách có pagination và trạng thái trang đơn."),
    ("Chi tiết sản phẩm: thông tin, mô tả tối thiểu 5 dòng, ít nhất 3 ảnh", "0", "Seed có nội dung và ảnh mẫu trong source; chưa có bằng chứng mở sản phẩm và xem đủ ảnh khi chạy.", "Chụp trang chi tiết và lần lượt các ảnh tại bonus/evidence/product-detail.png."),
    ("Mỗi sản phẩm có ít nhất 2 biến thể với tồn kho độc lập", "0", "Seed khai báo biến thể; chưa có bằng chứng chọn từng biến thể và tồn kho tương ứng.", "Chụp hai biến thể và kiểm tra tồn kho riêng."),
    ("Tìm kiếm từ khóa", "0", "Chưa lưu kết quả tìm kiếm runtime.", "Chụp từ khóa và kết quả phù hợp."),
    ("Lọc ít nhất 3 tiêu chí, bắt buộc thương hiệu và khoảng giá", "0", "Chưa lưu bằng chứng áp dụng đồng thời các bộ lọc.", "Chụp kết quả với brand, giá min/max và tiêu chí thứ ba."),
    ("Sắp xếp tên A-Z, Z-A, giá tăng và giá giảm", "0", "Chưa có bằng chứng thử đủ bốn thứ tự.", "Chụp kết quả tương ứng cả bốn lựa chọn."),
    ("Giỏ hàng AJAX: số lượng, giá, tổng, thuế và phí ship cập nhật không tải lại", "1/2", "Trang giỏ hàng từng được mở; chưa có bằng chứng cập nhật AJAX không reload và đối chiếu các khoản tiền.", "Quay thêm sản phẩm, đổi số lượng và ghi nhận không tải lại."),
    ("Checkout nhiều bước; guest checkout và checkout khi đăng nhập", "0", "Chưa có bằng chứng hoàn tất hai luồng checkout và xác nhận thông tin tài khoản/địa chỉ.", "Quay một luồng guest và một luồng customer đến trang kết quả."),
    ("Mã giảm giá: 5 ký tự chữ-số, tối đa 10 lượt, không hết hạn; hiển thị mức giảm trước thanh toán", "0", "Chưa xác minh toàn bộ quy tắc và quote giảm giá ở giao diện.", "Chụp mã, mức giảm trước trả tiền và số lượt sử dụng."),
    ("Email xác nhận sau khi đặt đơn/thanh toán thành công", "0", "Có xác nhận người dùng về gửi email khôi phục; chưa có bằng chứng email xác nhận đơn hàng được nhận.", "Lưu email xác nhận đơn thật đã nhận tại bonus/evidence/order-email.png."),
    ("Bình luận sản phẩm không cần đăng nhập", "0", "Chưa có bằng chứng gửi bình luận ở trạng thái guest.", "Chụp bình luận mới sau khi gửi mà không đăng nhập."),
    ("Đánh giá sao yêu cầu đăng nhập, không yêu cầu đã mua", "0", "Chưa có bằng chứng customer chưa mua gửi đánh giá thành công.", "Chụp rating từ tài khoản chưa có đơn hàng."),
    ("Bình luận/đánh giá cập nhật realtime qua WebSocket", "0", "Socket.IO có trong source; chưa có bằng chứng hai phiên trình duyệt nhận cập nhật trực tiếp.", "Quay hai trình duyệt cùng trang khi gửi review."),
    ("Điểm thưởng bằng 10% đơn và dùng ở đơn kế tiếp", "0", "Chưa có bằng chứng đối chiếu điểm phát sinh và sử dụng ở đơn tiếp theo.", "Chụp số điểm trước/sau và quote đơn tiếp theo."),
    ("Dashboard cơ bản: user, user mới, đơn, doanh thu, best sellers dạng biểu đồ", "0", "Chưa có ảnh dashboard có đủ số liệu và biểu đồ.", "Chụp dashboard admin có dữ liệu thật."),
    ("Dashboard nâng cao: năm/quý/tháng/tuần/khoảng ngày; đơn, doanh thu, lợi nhuận và so sánh", "0", "Chưa có bằng chứng kiểm tra các bộ lọc thời gian và số liệu so sánh.", "Chụp từng khoảng thời gian và biểu đồ so sánh."),
    ("Quản lý sản phẩm: thêm, sửa, xóa, danh mục và tồn kho", "0", "Chưa có bằng chứng CRUD sản phẩm được lưu thành công trên giao diện admin.", "Quay thao tác CRUD và kiểm tra kết quả catalog."),
    ("Quản lý user: xem, ban và sửa", "0", "Chưa có bằng chứng thao tác sửa/ban user.", "Chụp trước và sau thao tác trên user thử."),
    ("Danh sách đơn mới nhất trước, khoảng 20/trang, lọc thời gian", "0", "Chưa có bằng chứng kiểm tra sắp xếp, phân trang và bộ lọc ngày.", "Chụp danh sách đơn và các khoảng lọc."),
    ("Chi tiết đơn admin và đổi trạng thái", "0", "Chưa có bằng chứng đổi trạng thái và xem lịch sử sau cập nhật.", "Chụp chi tiết đơn trước/sau đổi trạng thái."),
    ("Quản lý mã giảm giá: ngày tạo, giá trị, lượt/tối đa, đơn áp dụng, tạo mã", "0", "Chưa có bằng chứng tạo mã và danh sách đơn áp dụng.", "Chụp màn hình danh sách mã và mã vừa tạo."),
    ("UI/UX responsive", "1/2", "Ảnh giao diện desktop đã được cung cấp; chưa có bằng chứng viewport điện thoại.", "Chụp cùng trang ở desktop và mobile."),
    ("Giá theo định dạng 75,299,000đ", "1/2", "Ảnh catalog đã cung cấp hiển thị dấu phân cách và hậu tố đ; chưa kiểm tra các trang còn lại.", "Chụp giá ở catalog, chi tiết, giỏ và đơn."),
    ("Danh sách đơn: mới nhất trước, phân trang, màu trạng thái", "0", "Chưa có bằng chứng runtime bao quát cả ba yêu cầu.", "Chụp ít nhất hai trang đơn và badge trạng thái."),
    ("Validate client/server, bcrypt, chống injection, XSS và CSRF", "0", "Chưa có biên bản kiểm tra bảo mật/input trên ứng dụng đang chạy.", "Lưu kết quả kiểm tra hợp lệ/không hợp lệ và lỗi bị từ chối an toàn."),
    ("Docker Compose: frontend, backend và DB tách container; chạy từ máy sạch", "1/2", "Người dùng đã chạy Compose và mở được storefront ở phiên bản trước; cấu hình Compose hiện tại chưa được xác minh lại từ máy sạch.", "Chụp docker compose ps sau build/start sạch và URL hoạt động."),
    ("Deployment public hosting", "1/2", "Ảnh website tại techhub-shop-three.vercel.app cho thấy deployment trả giao diện; chưa chứng minh toàn bộ tính năng backend/dịch vụ ngoài hoạt động.", "Lưu URL production và ảnh kiểm tra các luồng cần database/dịch vụ ngoài."),
    ("Scaling: Nginx round-robin, ít nhất 2 backend, session stateless/shared", "Đầy đủ", "bonus/evidence/14-scaling-containers.png cho thấy các container; 14-scaling-hostnames.png ghi 10 request mỗi backend; 14-scaling-logs.png ghi log hai replica.", "Đã có bằng chứng runtime: hai backend nhận request, Redis healthy và cả hai xử lý được request."),
    ("Bonus: GitHub Actions CI và publish Docker image", "Đầy đủ", "bonus/evidence/16-github-actions.png hiển thị checks/publish xanh; 16-ghcr-package.png có GHCR tags sha-1eb56eb và latest.", "Đã có bằng chứng run và package GHCR cùng commit SHA."),
    ("Bonus: Elasticsearch tìm kiếm", "Đầy đủ", "bonus/evidence/15-elasticsearch-containers.png, 15-elasticsearch-sync.png và 15-elasticsearch-search.png: ES healthy, đồng bộ 40 sản phẩm, query ThinkCore trả 2 kết quả.", "Đã có bằng chứng index và truy vấn runtime; cấu hình Vercel có ảnh 15-elasticsearch-vercel-env.png."),
    ("Bonus: microservices (ít nhất 3 service ngoài frontend/DB, giao tiếp bất đồng bộ)", "0", "Không có bằng chứng đạt tiêu chí; hai backend hiện là replicas cùng ứng dụng.", "Cần chạy ít nhất ba service độc lập và chứng minh giao tiếp async qua RabbitMQ/Redis."),
    ("Bonus: tính năng AI", "0", "Chưa có chatbot, tìm kiếm ảnh hoặc sentiment analysis chạy được xác nhận.", "Chụp màn hình tính năng AI đang chạy cùng kết quả thật."),
]


def shade(cell, color):
    props = cell._tc.get_or_add_tcPr()
    element = OxmlElement("w:shd")
    element.set(qn("w:fill"), color)
    props.append(element)


doc = Document()
section = doc.sections[0]
section.orientation = WD_ORIENT.LANDSCAPE
section.page_width, section.page_height = section.page_height, section.page_width
section.left_margin = Inches(0.45)
section.right_margin = Inches(0.45)
section.top_margin = Inches(0.45)
section.bottom_margin = Inches(0.45)
normal = doc.styles["Normal"]
normal.font.name = "Arial"
normal.font.size = Pt(8)
normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Arial")

heading = doc.add_heading("BẢNG TỰ ĐÁNH GIÁ RUBRIC", 0)
heading.alignment = WD_ALIGN_PARAGRAPH.CENTER
subtitle = doc.add_paragraph("Đồ án Web Programming with Node.js (502070) — TechHub Shop")
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
doc.add_paragraph(
    "Ngày lập: 05/12/2026. Mức 0 = chưa có bằng chứng chạy được; 1/2 = bằng chứng mới xác nhận một phần; "
    "Đầy đủ = đã chạy và có bằng chứng cho toàn bộ tiêu chí. Các ảnh/log bonus trong bonus/evidence/ "
    "được đối chiếu trực tiếp và gắn với từng mục; các mục khác không được nâng mức chỉ dựa trên mã nguồn."
)

table = doc.add_table(rows=1, cols=4)
table.style = "Table Grid"
table.autofit = False
widths = [Inches(2.5), Inches(0.55), Inches(3.9), Inches(3.15)]
headers = ["Mục rubric", "Mức", "Bằng chứng/giới hạn hiện tại", "Bằng chứng cần bổ sung"]
for cell, text, width in zip(table.rows[0].cells, headers, widths):
    cell.width = width
    cell.text = text
    shade(cell, "17365D")
    for run in cell.paragraphs[0].runs:
        run.font.bold = True
        run.font.color.rgb = RGBColor(255, 255, 255)

for item, level, evidence, next_proof in rows:
    cells = table.add_row().cells
    for cell, width in zip(cells, widths):
        cell.width = width
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    cells[0].text, cells[1].text, cells[2].text, cells[3].text = item, level, evidence, next_proof
    shade(cells[1], "C6EAD0" if level == "Đầy đủ" else "FFF2CC" if level == "1/2" else "FCE4D6")
    for cell in cells:
        for paragraph in cell.paragraphs:
            paragraph.paragraph_format.space_after = Pt(1)
            for run in paragraph.runs:
                run.font.size = Pt(7.5)

doc.add_paragraph(
    "Scaling, Elasticsearch và GitHub Actions được đánh dấu Đầy đủ dựa trên các ảnh runtime trong bonus/evidence/. "
    "Các chức năng khác vẫn được chấm riêng theo bằng chứng hiện có. VNPay sandbox từng được người dùng báo thanh toán thử "
    "thành công, nhưng ảnh kiểm tra sau cho thấy payment_intent còn pending; vì vậy checkout/email đơn chưa được đánh dấu đầy đủ."
)
doc.save(OUTPUT)
print(f"Rubric DOCX generated; entries: {len(rows)}")
