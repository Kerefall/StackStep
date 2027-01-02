public static class Sizes
{
    public static int FirstFit(int[] sizes, int needed)
    {
        int left = 0;
        int right = sizes.Length - 1;
        int answer = -1;
        while (left <= right)
        {
            int middle = left + (right - left) / 2;
            if (sizes[middle] >= needed)
            {
                answer = middle;
                right = middle - 1;
            }
            else
            {
                left = middle + 1;
            }
        }
        return answer;
    }
}
