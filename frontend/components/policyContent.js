/**
 * Nội dung bốn trang chính sách của Carbon Registry.
 * Mọi phát biểu đều đối chiếu trực tiếp từ mã nguồn hợp đồng thông minh, backend, CSDL và báo cáo đồ án.
 * Lưu ý: không đưa thông tin liên hệ, chứng nhận hay đối tác chưa được cung cấp.
 */

export const POLICIES_UPDATED_AT = "27/12/2026";

export const POLICIES = {
  issuance: {
    slug: "issuance",
    eyebrow: "Chính sách vận hành",
    title: "Chính sách phát hành tín chỉ",
    summary:
      "Quy định điều kiện đăng ký dự án, thẩm định độc lập bởi VVB, phát hành lô NFT có dãy sê-ri duy nhất và cơ chế chặn phát hành kép trong phạm vi hệ thống.",
    updatedAt: POLICIES_UPDATED_AT,
    related: ["retirement", "privacy", "terms"],
    sections: [
      {
        id: "pham-vi",
        number: "1",
        title: "Phạm vi áp dụng và đơn vị đo",
        paragraphs: [
          "Chính sách này mô tả quy trình và điều kiện phát hành lô tín chỉ các-bon trên nguyên mẫu Carbon Registry. Mỗi tín chỉ các-bon tương ứng một tấn khí CO₂ tương đương (1 tCO₂e) và gắn với một số sê-ri nguyên dương duy nhất trong cặp mã dự án và năm giảm phát thải (vintage).",
          "Hệ thống phân biệt rõ phần việc do con người thực hiện và phần ràng buộc do hợp đồng thông minh tự động kiểm tra, từ chối khi không thỏa điều kiện.",
        ],
      },
      {
        id: "dieu-kien-phat-hanh",
        number: "2",
        title: "Điều kiện trước khi phát hành lô tín chỉ",
        paragraphs: [
          "Một yêu cầu cấp tín chỉ phải đi qua đầy đủ ba bước ngoài chuỗi (off-chain) trước khi chuyển sang bước phát hành trên blockchain.",
        ],
        subsections: [
          {
            id: "dang-ky-du-an",
            number: "2.1",
            title: "Hồ sơ dự án và hồ sơ thiết kế (PDD)",
            paragraphs: [
              "Chủ dự án khai báo dự án theo các trường dữ liệu của mô hình CAD Trust V2.0 và có thể gắn hồ sơ thiết kế dự án (PDD). Chủ dự án tự nhập tên tổ chức thẩm định và ngày thẩm định của PDD; hệ thống chỉ kiểm tra tệp đã được tải lên, không xác nhận PDD đã thật sự được thẩm định. Backend lưu mã dự án duy nhất và không cho phép gửi yêu cầu cấp đối với dự án đang ở trạng thái Đã rút (Withdrawn).",
              "Chủ dự án không thể tự thay đổi trạng thái dự án; việc cập nhật trạng thái dự án thuộc thẩm quyền của tài khoản Cơ quan quản lý.",
            ],
          },
          {
            id: "bao-cao-giam-sat",
            number: "2.2",
            title: "Yêu cầu cấp và báo cáo giám sát",
            paragraphs: [
              "Chủ dự án gửi yêu cầu cấp tín chỉ ở trạng thái Chờ VVB thẩm định (SUBMITTED), kèm năm vintage, số lượng nguyên dương và tệp báo cáo giám sát. Backend chỉ nhận yêu cầu từ chính ví sở hữu dự án và chỉ chấp nhận khi mã băm của báo cáo giám sát đã có trong kho hồ sơ.",
            ],
          },
        ],
      },
      {
        id: "vai-tro-vvb-va-co-quan",
        number: "3",
        title: "Phân công giữa VVB và Cơ quan quản lý",
        paragraphs: [
          "Nguyên mẫu tách vai trò thẩm định khỏi vai trò phát hành: VVB phê duyệt kết quả thẩm định, còn cơ quan quản lý phát hành tín chỉ.",
        ],
        subsections: [
          {
            id: "vai-tro-vvb",
            number: "3.1",
            title: "Việc do VVB thực hiện",
            paragraphs: [
              "Tổ chức thẩm định độc lập (VVB) là con người và đơn vị thực hiện việc kiểm tra nội dung báo cáo giám sát, đối chiếu phương pháp luận và khảo sát ngoài hệ thống. Trên ứng dụng, VVB chỉ có vai trò off-chain (VERIFIER), không có quyền phát hành trên hợp đồng thông minh. Backend chặn người gửi yêu cầu hoặc chủ dự án tự thẩm định yêu cầu của chính mình.",
              "Nếu hồ sơ không đạt, VVB từ chối (REJECTED) kèm lý do. Nếu đạt, VVB tải báo cáo thẩm định lên hệ thống và phê duyệt yêu cầu sang trạng thái Đã duyệt, chờ phát hành (APPROVED). Backend kiểm tra mã băm của báo cáo thẩm định chưa được dùng cho đợt cấp khác và đề xuất số sê-ri đầu tiên cho lô mới.",
            ],
          },
          {
            id: "vai-tro-co-quan",
            number: "3.2",
            title: "Việc do Cơ quan quản lý thực hiện",
            paragraphs: [
              "Cơ quan quản lý (vai trò ADMIN trên backend và ISSUER_ROLE trên hợp đồng CarbonCreditNFT) kiểm tra lần cuối ví nhận, mã dự án, năm vintage, dãy sê-ri, số lượng và mã băm báo cáo thẩm định trên trình duyệt, sau đó tự ký giao dịch gọi hàm mintBatch bằng ví MetaMask. Backend không giữ khóa riêng và không ký thay giao dịch phát hành.",
              "Việc cấp hoặc thu hồi quyền phát hành trên hợp đồng thông minh do ví quản trị (DEFAULT_ADMIN_ROLE) thực hiện. Khi xảy ra sự cố, ví trực sự cố (PAUSER_ROLE) có quyền tạm dừng hợp đồng, nhưng chỉ ví quản trị mới mở lại được.",
            ],
          },
        ],
      },
      {
        id: "day-se-ri-va-chong-tinh-toan-kep",
        number: "4",
        title: "Dãy sê-ri và cơ chế chống tính toán kép",
        paragraphs: [
          "Mỗi lô tín chỉ phát hành trên hợp đồng CarbonCreditNFT là một NFT chuẩn ERC-721 mang một dãy sê-ri liên tục [serialFrom, serialFrom + quantity - 1]. Dưới đây là các quy tắc mà hợp đồng thông minh tự động chặn bằng mã nguồn, độc lập với giao diện và backend:",
        ],
        list: [
          "Hợp đồng chỉ cho phép ví có ISSUER_ROLE gọi mintBatch khi hợp đồng không ở trạng thái tạm dừng.",
          "Hợp đồng từ chối số lượng bằng 0 (lỗi InvalidQuantity) và từ chối mã băm báo cáo rỗng (lỗi InvalidDocumentHash).",
          "Hợp đồng chặn sử dụng lại mã băm báo cáo thẩm định đã từng dùng cho một lô khác (lỗi DocumentAlreadyUsed).",
          "Hợp đồng lưu sê-ri nhỏ nhất còn được phép cấp cho từng cặp mã dự án và năm vintage (nextAvailableSerial); nếu serialFrom bằng 0 hoặc nhỏ hơn giá trị này, hợp đồng từ chối giao dịch (lỗi SerialOverlap).",
          "Hợp đồng áp dụng hạn mức phát hành theo ngày cho mỗi ví phát hành (dailyMintLimit, mặc định 1.000.000 tCO₂e/ngày theo UTC) và từ chối khi vượt hạn mức (lỗi DailyMintLimitExceeded).",
          "Hợp đồng giới hạn độ dài chuỗi mã dự án (tối đa 100 byte) và URI metadata (tối đa 500 byte) để tránh dữ liệu bất thường.",
        ],
        subsections: [
          {
            id: "khoa-lo-trong-pool",
            number: "4.1",
            title: "Chặn bán kép khi giao dịch qua pool",
            paragraphs: [
              "Khi người sở hữu nạp một lô NFT vào hợp đồng CarbonPool, hợp đồng khóa NFT đó bên trong pool và đúc lượng token ERC-20 (PCC) đúng bằng phần tín chỉ còn lại của lô (1 PCC = 1 tCO₂e, không chia số thập phân). NFT chỉ rời khỏi pool khi người giữ đốt đủ PCC để đổi lại (redeem) hoặc bị đốt khi hủy hết toàn bộ lô.",
              "Nhờ bất biến này, cùng một lô tín chỉ không thể vừa được bán dưới dạng NFT vừa được bán dưới dạng token PCC trong hệ thống.",
            ],
          },
          {
            id: "gioi-han-pham-vi",
            number: "4.2",
            title: "Giới hạn của cơ chế chống tính toán kép",
            paragraphs: [
              "Hợp đồng thông minh không thể tự đánh giá nội dung khoa học của báo cáo giám sát hay báo cáo thẩm định; tính trung thực của số liệu giảm phát thải phụ thuộc vào công tác thẩm định của VVB và quyết định của Cơ quan quản lý.",
              "Cơ chế chặn phát hành kép và sử dụng kép chỉ có hiệu lực bên trong Carbon Registry. Hệ thống không kết nối với Verra Registry hay Hệ thống đăng ký quốc gia để tự động phát hiện trường hợp một dự án đăng ký trùng trên hai hệ thống độc lập.",
            ],
          },
        ],
      },
    ],
  },

  retirement: {
    slug: "retirement",
    eyebrow: "Chính sách vận hành",
    title: "Chính sách hủy tín chỉ",
    summary:
      "Giải thích tính chất vĩnh viễn của việc hủy tín chỉ, hai đường hủy hợp lệ, thông tin ghi trên chứng nhận hủy và cách công chúng tự đối chiếu trên blockchain.",
    updatedAt: POLICIES_UPDATED_AT,
    related: ["issuance", "privacy", "terms"],
    sections: [
      {
        id: "tinh-vinh-vien",
        number: "1",
        title: "Hủy tín chỉ là thao tác vĩnh viễn",
        paragraphs: [
          "Hủy tín chỉ (retirement) là thao tác dùng tín chỉ các-bon để ghi nhận bù trừ phát thải cho một người thụ hưởng xác định. Sau khi giao dịch hủy được xác nhận trên blockchain, phần tín chỉ và dãy sê-ri đã hủy không thể khôi phục, không thể chuyển nhượng và không thể hủy lại.",
          "Việc kiểm tra lại thông tin trước khi ký trên ví MetaMask là trách nhiệm của người thực hiện thao tác hủy.",
        ],
      },
      {
        id: "hai-duong-huy",
        number: "2",
        title: "Hai đường hủy tín chỉ trên hệ thống",
        subsections: [
          {
            id: "huy-truc-tiep",
            number: "2.1",
            title: "Hủy trực tiếp từ lô NFT",
            paragraphs: [
              "Người đang sở hữu lô NFT (hoặc người được ủy quyền hợp lệ theo chuẩn ERC-721) gọi hàm retire của hợp đồng CarbonCreditNFT để hủy một phần hoặc toàn bộ lô. Hợp đồng tự động kiểm tra quyền sở hữu/ủy quyền (lỗi NotOwnerNorApproved) và kiểm tra hợp đồng không đang tạm dừng.",
            ],
          },
          {
            id: "huy-qua-pool",
            number: "2.2",
            title: "Hủy từng phần qua pool bằng token PCC",
            paragraphs: [
              "Người giữ token PCC gọi hàm retire của hợp đồng CarbonPool, chỉ định mã lô NFT đang nằm trong pool và số lượng cần hủy. Hợp đồng CarbonPool tự động kiểm tra lô có đang trong pool (lỗi NotInPool), đốt đúng số PCC tương ứng từ ví người gọi (lỗi nếu không đủ số dư ERC-20), sau đó gọi hàm retireFor trên hợp đồng CarbonCreditNFT.",
              "Chỉ hợp đồng giữ vai trò RETIREMENT_AGENT_ROLE và đang trực tiếp sở hữu NFT đó mới gọi được retireFor.",
            ],
          },
        ],
      },
      {
        id: "quy-tac-hop-dong",
        number: "3",
        title: "Quy tắc hợp đồng thông minh tự động chặn",
        paragraphs: [
          "Ở cả hai đường hủy, hàm nội bộ trên CarbonCreditNFT tự động áp dụng các ràng buộc sau:",
        ],
        list: [
          "Từ chối nếu số lượng hủy bằng 0 (InvalidQuantity) hoặc vượt quá số tín chỉ còn lại của lô (ExceedsRemaining).",
          "Từ chối nếu tên người thụ hưởng để trống (EmptyBeneficiary).",
          "Giới hạn độ dài tên người thụ hưởng tối đa 255 byte và lý do hủy tối đa 500 byte (StringTooLong).",
          "Luôn hủy nối tiếp từ số sê-ri nhỏ nhất còn lại của lô, tính ra chính xác dãy [serialFrom, serialTo] đã hủy và cộng dồn vào trường retired của lô.",
          "Khi tổng số đã hủy bằng tổng số lượng của lô, hợp đồng tự động đốt NFT để không thể chuyển nhượng hay hủy tiếp; dữ liệu gốc của lô vẫn đọc được qua hàm getBatch.",
        ],
      },
      {
        id: "chung-nhan-huy",
        number: "4",
        title: "Chứng nhận hủy và người thụ hưởng",
        paragraphs: [
          "Mỗi lần hủy tạo ra một bản ghi chứng nhận hủy (RetirementCertificate) đánh số thứ tự tăng dần từ 0 và phát sự kiện CreditRetired trên blockchain. Chứng nhận gồm: mã lô NFT, dãy sê-ri đã hủy, số lượng tCO₂e, địa chỉ ví thực hiện hủy, tên người thụ hưởng, lý do hủy và thời điểm hủy.",
          "Người thụ hưởng là tổ chức hoặc cá nhân mà người thực hiện hủy nhập vào biểu mẫu để ghi nhận mục đích bù trừ. Hệ thống không tự xác minh pháp nhân hay kiểm tra quyền đại diện của người nhập tên người thụ hưởng; việc xác thực tuyên bố bù trừ thực tế thuộc trách nhiệm của đơn vị sử dụng và các bên thẩm tra bên ngoài.",
        ],
      },
      {
        id: "tra-cuu-cong-khai",
        number: "5",
        title: "Tra cứu công khai và tự đối chiếu",
        paragraphs: [
          "Bộ đồng bộ sự kiện của backend đọc sự kiện CreditRetired để tách khối sê-ri trong bảng units thành phần Đã hủy (Retired) và phần Đang lưu hành (Held), đồng thời lưu bản sao chứng nhận trong bảng retirements để phục vụ truy vấn nhanh.",
          "Mọi người xem công khai đều tra cứu được trạng thái của từng số sê-ri tại trang Tra cứu sê-ri và xem trang chứng nhận tương ứng mà không cần đăng nhập. Khi cần kiểm chứng độc lập không phụ thuộc vào máy chủ ứng dụng, người kiểm tra có thể gọi trực tiếp hàm getCertificate(certificateId) trên hợp đồng CarbonCreditNFT để đối chiếu dữ liệu gốc.",
        ],
      },
    ],
  },

  privacy: {
    slug: "privacy",
    eyebrow: "Chính sách dữ liệu",
    title: "Chính sách quyền riêng tư",
    summary:
      "Công bố rõ những loại dữ liệu hệ thống thu thập, nơi lưu trữ (trình duyệt, CSDL backend, blockchain) và những thông tin công khai không thể xóa sau khi ghi lên chuỗi.",
    updatedAt: POLICIES_UPDATED_AT,
    related: ["terms", "issuance", "retirement"],
    sections: [
      {
        id: "du-lieu-thu-thap",
        number: "1",
        title: "Các nhóm dữ liệu được lưu trữ",
        paragraphs: [
          "Hệ thống lưu dữ liệu phục vụ vận hành nguyên mẫu theo đúng cấu trúc bảng trong CSDL và hợp đồng thông minh, không thu thập mật khẩu hay khóa riêng ví của người dùng.",
        ],
        subsections: [
          {
            id: "tai-khoan-offchain",
            number: "1.1",
            title: "Dữ liệu tài khoản và hoạt động trong CSDL",
            paragraphs: [
              "Khi người dùng đăng nhập bằng chữ ký ví, hệ thống lưu địa chỉ ví (chữ thường), vai trò, tên tổ chức, email, dấu phiên đăng nhập và thời điểm tạo tài khoản. Giao diện hiện không hỏi email và tên tổ chức khi đăng nhập; cơ sở dữ liệu có sẵn hai trường này và lưu nếu được gửi qua API.",
              "Hệ thống còn lưu mã đăng nhập dùng một lần, tệp hồ sơ tải lên kèm mã băm và ví tải lên, yêu cầu cấp tín chỉ, số liệu phát thải và hạn ngạch doanh nghiệp tự khai báo cho dashboard, cùng nhật ký thao tác hệ thống gồm địa chỉ ví thực hiện, hành động, đối tượng, chi tiết, thời điểm và địa chỉ IP.",
            ],
          },
          {
            id: "cookie-va-trinh-duyet",
            number: "1.2",
            title: "Cookie phiên và dữ liệu lưu trên trình duyệt",
            paragraphs: [
              "Phiên đăng nhập nằm trong một cookie mà mã chạy trên trang không đọc được, hết hạn sau 2 giờ, và trình duyệt lưu thêm một dấu cho biết có thể đang đăng nhập để tránh gọi API kiểm tra phiên không cần thiết đối với khách chưa đăng nhập.",
            ],
          },
        ],
      },
      {
        id: "du-lieu-cong-khai",
        number: "2",
        title: "Dữ liệu công khai trên ứng dụng và trên blockchain",
        paragraphs: [
          "Mục tiêu của sổ đăng ký tín chỉ các-bon là cho phép bên thứ ba tự kiểm chứng lịch sử của từng số sê-ri. Vì vậy, các thông tin sau được công khai mà không cần đăng nhập:",
        ],
        list: [
          "Thông tin dự án, vị trí, các bên liên quan, hồ sơ PDD, kết quả thẩm định, các đợt cấp và trạng thái từng khối sê-ri.",
          "Dữ liệu lưu trực tiếp trên hợp đồng thông minh CarbonCreditNFT và CarbonPool: địa chỉ ví phát hành, địa chỉ ví nhận và ví đang giữ lô NFT, số dư PCC, mã dự án, năm vintage, dãy sê-ri, mã băm báo cáo thẩm định và URI metadata.",
          "Dữ liệu chứng nhận hủy khi thực hiện retire: địa chỉ ví thực hiện hủy, tên người thụ hưởng, lý do hủy, dãy sê-ri đã hủy, số lượng và thời điểm hủy.",
          "Số liệu phát thải, hạn ngạch doanh nghiệp tự khai báo và mức bù trừ theo năm: người biết địa chỉ ví đọc được qua API công khai mà không cần đăng nhập.",
          "Mọi tệp hồ sơ đã tải lên, gồm cả báo cáo giám sát: người có mã băm của tệp tải được tệp, đồng thời thấy tên tệp, ví tải lên và thời điểm tải.",
        ],
        subsections: [
          {
            id: "khong-the-xoa",
            number: "2.1",
            title: "Dữ liệu đã ghi lên blockchain không thể xóa được",
            paragraphs: [
              "Bản chất của blockchain là sổ cái chỉ ghi thêm. Mọi địa chỉ ví, tên người thụ hưởng và lý do hủy đã được xác nhận trong giao dịch trên blockchain đều hiển thị công khai và không thể sửa đổi hay xóa bỏ, kể cả khi người dùng ngừng sử dụng ứng dụng web.",
              "Hệ thống chưa có chức năng xóa tài khoản và chưa đặt thời hạn lưu cho dữ liệu trong CSDL. Người dùng không nên nhập thông tin cá nhân nhạy cảm (như số giấy tờ tùy thân, địa chỉ nhà riêng, số điện thoại cá nhân hoặc thông tin mật của doanh nghiệp) vào ô tên người thụ hưởng hay ô lý do hủy tín chỉ.",
            ],
          },
        ],
      },
      {
        id: "du-lieu-khong-cong-khai",
        number: "3",
        title: "Dữ liệu không công khai và quyền xem",
        paragraphs: [
          "Các thông tin sau không hiển thị công khai cho khách vãng lai:",
        ],
        list: [
          "Danh sách tài khoản trên hệ thống: chỉ cơ quan quản lý xem được.",
          "Yêu cầu cấp tín chỉ: chỉ chủ dự án đã gửi, VVB và cơ quan quản lý xem được. Riêng yêu cầu đã được VVB duyệt có trang metadata công khai gồm mã dự án, năm vintage, số lượng và mã băm báo cáo thẩm định.",
          "Nhật ký thao tác và địa chỉ IP: không có trên giao diện hay API.",
        ],
      },
      {
        id: "phan-quyen-va-bao-ve",
        number: "4",
        title: "Lưu trữ hồ sơ và kiểm soát truy cập",
        paragraphs: [
          "Các tệp PDD, báo cáo giám sát và báo cáo thẩm định được lưu ở kho lưu trữ tệp của máy chủ; trên blockchain chỉ lưu mã băm keccak256 của nội dung tệp. Người dùng có thể tải tệp qua API để tự băm lại và đối chiếu với mã băm on-chain.",
          "Nhật ký thao tác được thiết kế theo hướng chỉ thêm và đọc nhằm phục vụ truy vết hoạt động trên hệ thống thử nghiệm.",
        ],
      },
      {
        id: "luu-y-thu-nghiem",
        number: "5",
        title: "Phạm vi của chính sách trong đồ án",
        paragraphs: [
          "Do đây là hệ thống nguyên mẫu của đồ án tốt nghiệp sử dụng dữ liệu mô phỏng, người dùng chỉ nên thử nghiệm với thông tin giả định hoặc thông tin công khai của dự án mẫu.",
          "Chính sách này chỉ mô tả đúng cơ chế kỹ thuật đang cài đặt trong mã nguồn; không tuyên bố hệ thống đạt chứng nhận pháp lý về bảo vệ dữ liệu cá nhân hay thay thế văn bản pháp lý của một đơn vị vận hành thực tế.",
        ],
      },
    ],
  },

  terms: {
    slug: "terms",
    eyebrow: "Điều khoản thử nghiệm",
    title: "Điều khoản sử dụng",
    summary:
      "Xác định rõ phạm vi thử nghiệm của đồ án tốt nghiệp, trách nhiệm tự quản lý khóa ví MetaMask của người dùng và các giới hạn kỹ thuật của hệ thống.",
    updatedAt: POLICIES_UPDATED_AT,
    related: ["privacy", "issuance", "retirement"],
    sections: [
      {
        id: "pham-vi-thu-nghiem",
        number: "1",
        title: "Hệ thống thử nghiệm của đồ án tốt nghiệp",
        paragraphs: [
          "Carbon Registry là hệ thống thử nghiệm phục vụ đồ án tốt nghiệp 2026.1. Toàn bộ lô NFT, token PCC, dãy sê-ri, hồ sơ dự án, báo cáo thẩm định và chứng nhận hủy trên hệ thống chỉ phục vụ mục đích nghiên cứu, minh họa kỹ thuật và kiểm thử; các tín chỉ trên hệ thống không có giá trị giao dịch và không có giá trị pháp lý.",
          "Hệ thống không kết nối với Hệ thống đăng ký quốc gia về hạn ngạch và tín chỉ các-bon, sàn giao dịch HNX, VSDC, Verra Registry hay bất kỳ chương trình tín chỉ thương mại nào.",
        ],
      },
      {
        id: "trach-nhiem-giu-khoa-vi",
        number: "2",
        title: "Trách nhiệm giữ khóa ví và ký giao dịch",
        paragraphs: [
          "Hệ thống xác thực người dùng bằng chữ ký ví theo chuẩn EIP-4361 thông qua tiện ích MetaMask và không lưu trữ mật khẩu hay khóa riêng (private key).",
        ],
        list: [
          "Người dùng tự chịu trách nhiệm bảo vệ cụm từ khôi phục, khóa riêng và thiết bị cài đặt ví MetaMask.",
          "Người dùng phải đọc kỹ nội dung thông điệp đăng nhập (tên miền, mã mạng) và các tham số giao dịch (địa chỉ ví nhận, mã dự án, dãy sê-ri, số lượng, người thụ hưởng) trên MetaMask trước khi ký.",
          "Không bao giờ dùng ví chứa tài sản thật hoặc gửi tiền thật vào các địa chỉ thử nghiệm công khai của mạng Hardhat cục bộ.",
          "Nếu một tài khoản bị lộ khóa, hệ thống không có cơ chế khôi phục tài sản hay đảo ngược giao dịch đã xác nhận trên blockchain.",
        ],
      },
      {
        id: "phan-quyen-va-tam-dung",
        number: "3",
        title: "Vai trò tài khoản và quyền tạm dừng",
        paragraphs: [
          "Khi kết nối ví lần đầu, người dùng chỉ tự chọn được vai trò Doanh nghiệp mua (BUYER) hoặc Chủ dự án (PROJECT_OWNER). Vai trò VVB (VERIFIER) và Cơ quan quản lý (ADMIN / ISSUER_ROLE) chỉ do Cơ quan quản lý phân quyền (hoặc cấu hình khi triển khai môi trường).",
          "Khi phát hiện sự cố, tài khoản có vai trò PAUSER_ROLE có thể tạm dừng hợp đồng CarbonCreditNFT để chặn phát hành, chuyển nhượng NFT, chuyển token PCC và hủy tín chỉ. Chỉ tài khoản nắm quyền quản trị (DEFAULT_ADMIN_ROLE) mới mở lại hợp đồng sau khi xử lý.",
        ],
      },
      {
        id: "gioi-han",
        number: "4",
        title: "Giới hạn dữ liệu và giới hạn trách nhiệm",
        list: [
          "Số liệu phát thải và hạn ngạch trên trang Dashboard là dữ liệu do người dùng tự khai báo để mô phỏng việc so sánh bù trừ, không ghi lên blockchain và không dùng cho mục đích báo cáo tuân thủ.",
          "Chứng nhận hủy trên hệ thống phản ánh sự kiện CreditRetired trên mạng blockchain mà ứng dụng đang cấu hình (mạng cục bộ hoặc mạng thử nghiệm Sepolia), không thay thế xác nhận của cơ quan có thẩm quyền.",
          "Cơ sở dữ liệu backend có thể được đặt lại khi chạy thử nghiệm cục bộ hoặc bảo trì; trong trường hợp bản sao off-chain khác với dữ liệu trên hợp đồng thông minh, dữ liệu on-chain là nguồn đối chiếu gốc.",
        ],
      },
    ],
  },
};

export const POLICY_ORDER = ["issuance", "retirement", "privacy", "terms"];
