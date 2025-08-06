const Test = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Frontend Test Page</h1>
      <p className="mb-4">If you can see this, the frontend is working!</p>
      <div className="space-y-2">
        <p>Frontend URL: http://localhost:5173</p>
        <p>Backend API URL: http://localhost:5222</p>
        <p>Swagger UI: http://localhost:5222/swagger</p>
      </div>
    </div>
  );
};

export default Test;