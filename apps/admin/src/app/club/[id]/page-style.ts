import styled from "@emotion/styled";

// 구성원이 많아도 길게 늘어지지 않게 폭이 되는 만큼 여러 칸으로 나눔
export const MemberList = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  list-style: none;
  margin: 4px 0 0;
  padding: 0;

  /* 줄마다 이미 44px이라 위아래로 겹치지 않게 함 */
  a {
    margin: 0;
  }
`;
