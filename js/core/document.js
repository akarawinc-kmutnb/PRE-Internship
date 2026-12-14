const DOC_MODULE = (() => {
    const GARUDA_IMG_URL = "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Garuda_Emblem_of_Thailand.svg/200px-Garuda_Emblem_of_Thailand.svg.png";

    function renderOfficialTemplate(req, type, customDocNo = null, customIssuedDate = null, customVisitDate = null, customVisitType = null) {
        const state = STATE_MODULE.getState();
        const todayStr = new Date().toISOString().split('T')[0];

        let docNo = customDocNo;
        let issuedDate = customIssuedDate || todayStr;
        let subject = '';
        let bodyParagraph1 = '';
        let bodyParagraph2 = '';
        let badgeTitle = '';

        const studentListHtml = `
            <div class="pl-12 my-3 font-medium">
                1. &nbsp;${req.studentName} &nbsp;&nbsp;รหัสประจำตัวนักศึกษา &nbsp;${req.studentId}
            </div>
        `;

        if (type === 'REQUEST') {
            badgeTitle = 'ฉบับที่ 1: หนังสือขอความอนุเคราะห์รับนักศึกษาเข้าฝึกงาน';
            docNo = docNo || req.requestDocNo || 'อว.7103 / วผ.xxx / 2569';
            issuedDate = customIssuedDate || req.requestDocDate || todayStr;
            subject = 'ขอความอนุเคราะห์รับนักศึกษาเข้าฝึกงาน';
            bodyParagraph1 = `เนื่องจากภาควิชาวิศวกรรมการผลิตและหุ่นยนต์ คณะวิศวกรรมศาสตร์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ มีความประสงค์ใคร่ขอความอนุเคราะห์หน่วยงานของท่านรับนักศึกษาระดับปริญญาบัณฑิตเข้าฝึกงานเพื่อเพิ่มทักษะการเรียนรู้เกี่ยวกับการทำงานในภาคอุตสาหกรรม และลักษณะงานทั่วไปทางด้าน${req.position} ตั้งแต่วันที่ ${UI_MODULE.formatThaiDate(req.startDate)} ถึง วันที่ ${UI_MODULE.formatThaiDate(req.endDate)} ดังรายชื่อนักศึกษาต่อไปนี้`;
            bodyParagraph2 = `จึงเรียนมาเพื่อขอความอนุเคราะห์ หน่วยงานตอบกลับใบตอบรับนักศึกษาเข้าฝึกงานตามเอกสารที่แนบมาด้วย ภาควิชาฯ ใคร่ขอขอบพระคุณเป็นอย่างยิ่งมา ณ โอกาสนี้ด้วย`;
        } else if (type === 'DISPATCH') {
            badgeTitle = 'ฉบับที่ 2: หนังสือส่งตัวนักศึกษาเข้าฝึกงาน';
            docNo = docNo || req.dispatchDocNo || 'อว.7103 / วผ.xxx / 2569';
            issuedDate = customIssuedDate || req.dispatchDocDate || todayStr;
            subject = 'ขอส่งตัวนักศึกษาเข้าฝึกงาน';
            bodyParagraph1 = `ตามที่หน่วยงานของท่านได้ให้ความอนุเคราะห์ตอบรับนักศึกษาภาควิชาวิศวกรรมการผลิตและหุ่นยนต์ คณะวิศวกรรมศาสตร์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ เข้าฝึกงานเพื่อเพิ่มทักษะการเรียนรู้เกี่ยวกับการทำงานในภาคอุตสาหกรรม และลักษณะงานทั่วไปทางด้าน${req.position} ตั้งแต่วันที่ ${UI_MODULE.formatThaiDate(req.startDate)} ถึง วันที่ ${UI_MODULE.formatThaiDate(req.endDate)} ดังรายชื่อนักศึกษาต่อไปนี้`;
            bodyParagraph2 = `บัดนี้ ภาควิชาฯ ขอส่งตัวนักศึกษาดังกล่าวมารายงานตัวเพื่อเข้าปฏิบัติงานฝึกงานกับหน่วยงานของท่าน และขอความอนุเคราะห์ท่านได้โปรดมอบหมายผู้ดูแล รวมถึงประเมินผลการฝึกงานเมื่อครบกำหนดระยะเวลาดังกล่าว ภาควิชาฯ ใคร่ขอขอบพระคุณเป็นอย่างยิ่งมา ณ โอกาสนี้ด้วย`;
        } else if (type === 'VISIT') {
            badgeTitle = 'ฉบับที่ 3: หนังสือขออนุญาตเข้านิเทศงานนักศึกษา';
            docNo = docNo || req.visitDocNo || 'อว.7103 / วผ.xxx / 2569';
            issuedDate = customIssuedDate || req.visitDocDate || todayStr;
            const vDate = customVisitDate || req.visitDate || todayStr;
            const vType = (customVisitType || req.visitType) === 'ONLINE' ? 'ผ่านระบบออนไลน์ (Online)' : 'ณ สถานประกอบการ (Onsite)';
            const advisorName = req.advisor || state.currentUser.advisorName;
            subject = 'ขออนุญาตเข้านิเทศงานนักศึกษาฝึกงาน';
            bodyParagraph1 = `ตามที่หน่วยงานของท่านได้ให้ความอนุเคราะห์รับนักศึกษาภาควิชาวิศวกรรมการผลิตและหุ่นยนต์ คณะวิศวกรรมศาสตร์ มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ เข้าฝึกงานทางด้าน${req.position} ตั้งแต่วันที่ ${UI_MODULE.formatThaiDate(req.startDate)} ถึง วันที่ ${UI_MODULE.formatThaiDate(req.endDate)} ดังรายชื่อนักศึกษาต่อไปนี้`;
            bodyParagraph2 = `ในการนี้ ภาควิชาฯ จึงขอมอบหมายให้ <strong>${advisorName}</strong> อาจารย์นิเทศก์ประจำภาควิชา ขออนุญาตเข้านิเทศงานนักศึกษาในรูปแบบ${vType} ในวันที่ ${UI_MODULE.formatThaiDate(vDate)} จึงเรียนมาเพื่อโปรดพิจารณาอนุญาต ภาควิชาฯ ใคร่ขอขอบพระคุณเป็นอย่างยิ่งมา ณ โอกาสนี้ด้วย`;
        }

        return `
            <div class="mb-2 flex justify-between items-center">
                <span class="text-[11px] font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded">${badgeTitle}</span>
            </div>
            <div id="printable-document" class="official-doc-paper rounded-lg text-[15px]">
                <div>
                    <div class="flex justify-center mb-2">
                        <img src="${GARUDA_IMG_URL}" alt="ตราครุฑ" class="h-16 object-contain">
                    </div>

                    <div class="grid grid-cols-12 items-start mb-3">
                        <div class="col-span-6 pt-1">
                            ที่ <span id="doc-preview-no">${docNo}</span>
                        </div>
                        <div class="col-span-6 pl-4 leading-snug">
                            <div>มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ</div>
                            <div>1518 ถนนประชาราษฎร์ 1 แขวงวงศ์สว่าง</div>
                            <div>เขตบางซื่อ กรุงเทพฯ 10800</div>
                        </div>
                    </div>

                    <div class="text-center my-4">
                        <span id="doc-preview-date">${UI_MODULE.formatThaiDate(issuedDate)}</span>
                    </div>

                    <div class="space-y-1.5 mb-4">
                        <div class="flex">
                            <div class="w-14 font-normal">เรื่อง</div>
                            <div class="flex-1">${subject}</div>
                        </div>
                        <div class="flex">
                            <div class="w-14 font-normal">เรียน</div>
                            <div class="flex-1">
                                <div>${req.contactPerson}</div>
                                <div>${req.companyName}</div>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-3 text-justify leading-[1.8]">
                        <p class="indent-12">${bodyParagraph1}</p>
                        ${studentListHtml}
                        <p class="indent-12">${bodyParagraph2}</p>
                    </div>

                    <div class="mt-8 grid grid-cols-12">
                        <div class="col-span-5"></div>
                        <div class="col-span-7 text-center space-y-1">
                            <p>ขอแสดงความนับถือ</p>
                            <div class="h-14 flex items-center justify-center text-slate-400 italic text-xs">[ ลายเซ็นอิเล็กทรอนิกส์ ]</div>
                            <p>(ผู้ช่วยศาสตราจารย์ ดร.นพรัตน์ สีม่วง)</p>
                            <p>หัวหน้าภาควิชาวิศวกรรมการผลิตและหุ่นยนต์</p>
                        </div>
                    </div>
                </div>

                <div class="mt-10 pt-4 text-[12px] leading-snug text-slate-800">
                    <div>ภาควิชาวิศวกรรมการผลิตและหุ่นยนต์</div>
                    <div>โทรศัพท์ 02-555 2000 ต่อ 8218</div>
                    <div>E-mail : somsupang.m@eng.kmutnb.ac.th</div>
                </div>
            </div>
        `;
    }

    function openDocumentViewer(reqId, type) {
        const req = STATE_MODULE.getState().requests.find(r => r.id === reqId);
        if (!req) return;

        const titles = {
            REQUEST: 'หนังสือขอความอนุเคราะห์รับนักศึกษาเข้าฝึกงาน (มจพ.)',
            DISPATCH: 'หนังสือส่งตัวนักศึกษาเข้าฝึกงาน (มจพ.)',
            VISIT: 'หนังสือขออนุญาตเข้านิเทศงานนักศึกษา (มจพ.)'
        };

        const html = `
            <div class="space-y-4">
                <div class="flex flex-wrap justify-between items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div class="text-xs text-slate-600">
                        นักศึกษา: <strong>${req.studentName}</strong> (${req.studentId}) | บริษัท: <strong>${req.companyName}</strong>
                    </div>
                    <button onclick="window.print()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg text-xs font-medium shadow-sm">
                        พิมพ์เอกสาร / บันทึกเป็น PDF
                    </button>
                </div>
                ${renderOfficialTemplate(req, type)}
            </div>
        `;
        UI_MODULE.openModal(titles[type] || 'เอกสารราชการ', html);
    }

    return {
        renderOfficialTemplate,
        openDocumentViewer
    };
})();