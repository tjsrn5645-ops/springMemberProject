import React, { useEffect, useState } from "react"; // React와 상태 관리(useState), 생명주기/사이드 이펙트(useEffect) 훅 불러오기
import { useNavigate, useParams } from "react-router-dom"; // 페이지 이동(useNavigate)과 URL 경로 파라미터 추출(useParams) 훅 불러오기
import { deptApi } from "../api/axiosInstance"; // 백엔드 API 호출 함수들이 정의된 Axios 모듈 불러오기
import type { DeptDto } from "../types/Dept"; // 부서 데이터 타입(DeptDto) 불러오기
import "./DeptDetail.css"; // 상세 페이지 전용 스타일시트 불러오기

export default function DeptDetail() {
  // URL 경로(/dept/:deptno)에서 동적 파라미터인 deptno 값을 문자열(string)로 추출 (예: "/dept/10" -> "10")
  const { deptno } = useParams<{ deptno: string }>();
  // 코드 실행 중 다른 페이지로 이동시키기 위한 함수 생성
  const navigate = useNavigate();
  // 추출한 문자열 deptno를 백엔드 API(int)에 맞게 숫자(number) 타입으로 변환
  const deptNoNum = Number(deptno);

  // [상태 관리 변수들]
  const [dept, setDept] = useState<DeptDto | null>(null); // 서버에서 받아온 원본 부서 상세 데이터 (초기값은 null)
  const [isEditing, setIsEditing] = useState(false); // 현재 화면이 '조회 모드(false)'인지 '수정 모드(true)'인지 구분하는 스위치 상태
  const [dname, setDname] = useState(""); // 수정 폼에서 사용자가 입력하는 '부서명' 상태
  const [loc, setLoc] = useState(""); // 수정 폼에서 사용자가 입력하는 '지역(위치)' 상태

  /**
   * [단건 상세 조회 함수] 백엔드에서 특정 부서 정보를 가져와 상태에 세팅
   */
  const fetchDetail = async () => {
    try {
      const res = await deptApi.getDetail(deptNoNum); // GET /api/dept/{deptno} 호출
      setDept(res.data); // 원본 데이터 상태(dept) 업데이트
      setDname(res.data.dname); // 수정 시 기본값으로 보여주기 위해 dname 상태에도 기존 부서명 세팅
      setLoc(res.data.loc); // 수정 시 기본값으로 보여주기 위해 loc 상태에도 기존 지역 세팅
      setIsEditing(false); // 조회가 완료되면 기본 '조회 모드'로 전환
    } catch (err) {
      console.error("부서 상세 조회 실패 : ", err);
      alert("존재하지 않는 부서입니다."); // 잘못된 번호로 접근하거나 삭제된 부서일 경우 알림
      navigate("/"); // 메인 목록 페이지로 강제 이동
    }
  };

  // 페이지가 처음 열리거나 URL의 deptNoNum 값이 바뀔 때마다 상세 정보 조회 함수 실행
  useEffect(() => {
    if (deptNoNum) {
      // deptNoNum이 유효한 숫자일 때만 실행
      fetchDetail();
    }
  }, [deptNoNum]);

  /**
   * [수정 저장 함수] 수정 폼에서 '저장' 버튼을 눌렀을 때 실행
   */
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault(); // <form> 제출 시 브라우저가 페이지를 새로고침하는 기본 동작 방지
    try {
      // PUT /api/dept/{deptno} 호출하여 수정된 데이터(deptno, dname, loc)를 백엔드로 전송
      await deptApi.update(deptNoNum, { deptno: deptNoNum, dname, loc });
      alert("부서 정보가 수정되었습니다.");
      fetchDetail(); // 수정된 최신 데이터를 다시 불러오고 '조회 모드'로 복귀
    } catch (err) {
      console.error("부서 수정 실패: ", err);
      alert("수정 중 오류가 발생하였습니다.");
    }
  };

  /**
   * [삭제 함수] '삭제' 버튼을 눌렀을 때 실행
   */
  const handleDelete = async () => {
    // 브라우저 확인창을 띄워 사용자가 '취소'를 누르면 함수 즉시 종료
    if (!window.confirm("정말로 부서를 삭제하시겠습니까?")) return;
    try {
      await deptApi.delete(deptNoNum); // DELETE /api/dept/{deptno} 호출
      alert("부서 정보가 삭제되었습니다.");
      navigate("/"); // 삭제가 완료되었으므로 메인 목록 페이지로 이동
    } catch (err) {
      console.error("부서 삭제 실패: ", err);
      alert("삭제 중 오류가 발생하였습니다.");
    }
  };

  // API 응답이 오기 전(dept가 null일 때) 화면에 보여줄 로딩 UI (Early Return 패턴)
  if (!dept) {
    return <div className="detail-container">데이터를 불러오는 중...</div>;
  }

  return (
    <div className="detail-container">
      <h2 className="detail-title">부서 상세 정보</h2>

      {/* 삼항 연산자: isEditing 상태에 따라 [수정 폼 화면]과 [단순 조회 화면]을 전환 */}
      {isEditing ? (
        // ================= [1] 수정 모드 (isEditing === true) =================
        <form onSubmit={handleUpdate}>
          <table className="detail-table">
            <tbody>
              <tr>
                <th>부서번호</th>
                <td>
                  {/* 부서번호(PK)는 수정할 수 없도록 disabled 처리하여 원본 데이터 표시 */}
                  <input
                    type="number"
                    className="detail-input"
                    value={dept.deptno}
                    disabled
                  />
                </td>
              </tr>

              <tr>
                <th>부서명</th>
                <td>
                  {/* 사용자가 타이핑할 때마다 onChange가 실행되어 dname 상태가 실시간 변경됨 */}
                  <input
                    type="text"
                    className="detail-input"
                    value={dname}
                    onChange={(e) => setDname(e.target.value)}
                    required // 빈 값 제출 방지(HTML5 기본 유효성 검사)
                  />
                </td>
              </tr>

              <tr>
                <th>지역(위치)</th>
                <td>
                  {/* 사용자가 타이핑할 때마다 onChange가 실행되어 loc 상태가 실시간 변경됨 */}
                  <input
                    type="text"
                    className="detail-input"
                    value={loc}
                    onChange={(e) => setLoc(e.target.value)}
                    required
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <div className="detail-btn-area">
            {/* type="submit": 클릭 시 감싸고 있는 <form>의 onSubmit(handleUpdate) 실행 */}
            <button type="submit" className="btn-save">
              저장
            </button>
            {/* type="button": form 안에 있지만 제출되지 않고 단순히 수정 모드만 취소(false)함 */}
            <button
              type="button"
              className="btn-list"
              onClick={() => setIsEditing(false)}
            >
              취소
            </button>
          </div>
        </form>
      ) : (
        // ================= [2] 조회 모드 (isEditing === false) =================
        <>
          <table className="detail-table">
            <tbody>
              <tr>
                <th>부서번호</th>
                <td>{dept.deptno}</td> {/* 원본 데이터의 부서번호 출력 */}
              </tr>
              <tr>
                <th>부서명</th>
                <td>{dept.dname}</td> {/* 원본 데이터의 부서명 출력 */}
              </tr>
              <tr>
                <th>지역(위치)</th>
                <td>{dept.loc}</td> {/* 원본 데이터의 지역 출력 */}
              </tr>
            </tbody>
          </table>

          <div className="detail-btn-area">
            {/* 클릭 시 isEditing을 true로 바꿔 위의 수정 폼 화면으로 전환 */}
            <button
              type="button"
              className="btn-edit"
              onClick={() => setIsEditing(true)}
            >
              수정
            </button>
            {/* 클릭 시 삭제 확인 후 API 호출 */}
            <button type="button" className="btn-delete" onClick={handleDelete}>
              삭제
            </button>
            {/* 클릭 시 메인 목록 페이지("/")로 이동 */}
            <button
              type="button"
              className="btn-list"
              onClick={() => navigate("/")}
            >
              목록으로
            </button>
          </div>
        </>
      )}
    </div>
  );
}
