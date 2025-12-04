import { useGetMeQuery } from "../features/auth/authApi";

export default function ProfilePage() {
  const { data, isLoading } = useGetMeQuery();

  if (isLoading) return <p>Loading...</p>;

  return (
    <div style={{ padding: 50 }}>
      <h1>Profile</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
