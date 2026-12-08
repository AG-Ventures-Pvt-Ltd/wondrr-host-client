"use client";

import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { getData } from "./baseApi";

export const useGetData = <T>(
  url: string,
  options?: Omit<UseQueryOptions<T, Error>, 'queryKey' | 'queryFn'>
) => {
  return useQuery<T>({
    queryKey: [url],
    queryFn: () => getData<T>(url),
    ...options,
  });
};

