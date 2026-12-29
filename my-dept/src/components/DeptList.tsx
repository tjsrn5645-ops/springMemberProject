import React, { useEffect, useState } from "react"; // React와 상태 관리(useState), 생명주기/사이드 이펙트(useEffect) 훅 불러오기
import { Link, useNavigate } from "react-router-dom"; // 페이지 이동을 위한 Link 컴포넌트와 프로그래밍 방식 이동 함수(useNavigate) 불러오기
import { deptApi } from "../api/axiosInstance"; // 백엔드 API와 통신하기 위해 미리 설정해 둔 Axios 호출 모듈 불러오기
import type { DeptDto } from "../types/Dept"; // 백엔드의 DeptDto와 구조를 맞춘 TypeScript 타입 정의 불러오기
import "./DeptList.css"; // 이 컴포넌트에 적용할 스타일시트(CSS) 불러오기

// React.FC(Function Component): 함수형 컴포넌트임을 명시하는 TypeScript 타입
const DeptList: React.FC = () => {
  // list: 부서 목록 배열을 저장할 상태 변수 (초기값은 빈 배열 [])
  // setList: list 상태를 변경할 때 사용하는 함수 (<DeptDto[]>로 배열 내부 객체의 타입 지정)
  const [list, setList] = useState<DeptDto[]>([]);

  // 클릭 이벤트 등 코드 실행 중에 특정 경로(URL)로 페이지를 이동시키기 위한 함수 생성
  const navigate = useNavigate();

  // 컴포넌트가 화면에 처음 렌더링될 때 딱 한 번 실행되는 훅 (의존성 배열이 빈 배열 []이기 때문)
  useEffect(() => {
    deptApi
      .getList() // 백엔드의 GET /api/dept API 호출 (비동기 요청)
      .then((res) => setList(res.data)) // 요청 성공 시: 백엔드가 보내준 데이터(res.data)를 list 상태에 저장 -> 화면 자동 재렌더링
      .catch((err) => console.error("부서 목록 조회실패: ", err)); // 요청 실패 시: 브라우저 콘솔에 에러 메시지 출력
  }, []);

  // 화면에 실제로 그려질 JSX(HTML과 유사한 문법) 반환
  return (
    <div className="list-container">
      <h2 className="list-title">부서 목록</h2>

      {/* 부서 목록을 표 형태로 보여주기 위한 table 태그 */}
      <table className="board-table">
        <thead>
          <tr>
            {/* 각 열(컬럼)의 너비 비율을 인라인 스타일로 지정 */}
            <th style={{ width: "20%" }}>부서번호</th>
            <th style={{ width: "40%" }}>부서이름</th>
            <th style={{ width: "40%" }}>지역(위치)</th>
          </tr>
        </thead>
        <tbody>
          {/* 삼항 연산자: list 배열에 데이터가 1개 이상 있는지 확인 */}
          {list.length > 0 ? (
            // 데이터가 있을 경우: map() 함수로 배열을 순회하며 부서 개수만큼 <tr>(행)을 반복 생성
            list.map((dept) => (
              <tr
                key={dept.deptno} // React가 리스트의 각 항목을 고유하게 식별하고 효율적으로 업데이트하기 위한 필수 속성(PK 사용)
                onClick={() => navigate(`/dept/${dept.deptno}`)} // 행(tr)의 어느 곳을 클릭하든 해당 부서의 상세 페이지(/dept/부서번호)로 이동
              >
                <td>{dept.deptno}</td> {/* 부서번호 출력 */}
                <td>
                  {/* 부서이름 클릭 시에도 상세 페이지로 이동하도록 Link 태그 적용 */}
                  <Link className="title-link" to={`/dept/${dept.deptno}`}>
                    {dept.dname}
                  </Link>
                </td>
                <td>{dept.loc}</td> {/* 부서 위치(지역) 출력 */}
              </tr>
            ))
          ) : (
            // 데이터가 없을 경우(list.length === 0): 3칸을 하나로 합쳐(colSpan={3}) 안내 문구 표시
            <tr>
              <td colSpan={3}>등록된 부서가 존재하지 않습니다.</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* 하단 버튼 영역 */}
      <div className="btn-area">
        {/* 클릭 시 부서 등록 페이지(/dept/write)로 이동 */}
        <Link to={"/dept/write"}>
          <button className="btn-write">부서 등록</button>
        </Link>
      </div>
    </div>
  );
};

export default DeptList; // 다른 파일(예: App.tsx의 라우터)에서 이 컴포넌트를 불러와 사용할 수 있도록 내보내기
