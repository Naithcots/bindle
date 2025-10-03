const token = localStorage.getItem("token");
const baseUrl = import.meta.env.VITE_API_URL;

const fetchAuth = (path: string, opts: RequestInit) => {
  return fetch(`${baseUrl}${path}`, {
    ...opts,
    headers: {
      ...opts.headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
};

export default fetchAuth;
