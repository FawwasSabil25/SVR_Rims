"use client";

export default function ErrorComponent({ error }: { error: { message: string } }) {
  return (
    <div className="min-h-full flex flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-red-600">
          Login failed
        </h2>
        <p className="mt-2 text-center text-sm/6 text-gray-600">{error.message}</p>
      </div>
    </div>
  );
}
