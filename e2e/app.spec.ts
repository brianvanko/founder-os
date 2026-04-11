import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should display login page with correct elements', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
  });

  test('should display signup page with correct elements', async ({ page }) => {
    await page.goto('/signup');
    await expect(page.getByRole('heading', { name: 'Create Account' })).toBeVisible();
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create Account' })).toBeVisible();
  });

  test('should show error on invalid login', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('invalid@example.com');
    await page.getByLabel('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Invalid email or password')).toBeVisible();
  });
});

test.describe('Landing Page', () => {
  test('should display home page with correct elements', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Your Private Operating System' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get Started Free' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign In' })).toBeVisible();
  });
});

test.describe('Dashboard', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display dashboard overview', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('should display reviews section', async ({ page }) => {
    await page.goto('/dashboard/reviews');
    await expect(page.getByRole('heading', { name: 'Reviews' })).toBeVisible();
    await expect(page.getByText('Your reflection and review system')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Daily Reviews' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Weekly Reviews' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Quarterly Reviews' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Annual Reviews' })).toBeVisible();
  });

  test('should display goals section', async ({ page }) => {
    await page.goto('/dashboard/goals');
    await expect(page.getByRole('heading', { name: 'Goals' })).toBeVisible();
    await expect(page.getByText('Track your 1-year, 3-year, and 10-year goals')).toBeVisible();
    await expect(page.getByRole('link', { name: '1-Year Goals' })).toBeVisible();
    await expect(page.getByRole('link', { name: '3-Year Goals' })).toBeVisible();
    await expect(page.getByRole('link', { name: '10-Year Goals' })).toBeVisible();
  });

  test('should display documents section', async ({ page }) => {
    await page.goto('/dashboard/documents');
    await expect(page.getByRole('heading', { name: 'Documents' })).toBeVisible();
    await expect(page.getByText('Your core operating documents and frameworks')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Core Documents' })).toBeVisible();
  });

  test('should display interviews section', async ({ page }) => {
    await page.goto('/dashboard/interviews');
    await expect(page.getByRole('heading', { name: 'Interviews' })).toBeVisible();
    await expect(page.getByText('Deep reflection exercises to gain clarity on your past, values, and future')).toBeVisible();
  });
});

test.describe('Daily Reviews', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display daily reviews page', async ({ page }) => {
    await page.goto('/dashboard/reviews/daily');
    await expect(page.getByRole('heading', { name: 'Daily Reviews' })).toBeVisible();
    await expect(page.getByText('Your daily check-ins and patterns')).toBeVisible();
  });

  test('should display new daily review form', async ({ page }) => {
    await page.goto('/dashboard/reviews/daily/new');
    await expect(page.getByRole('heading', { name: 'Daily Check-in' })).toBeVisible();
    await expect(page.getByText('Energy Level')).toBeVisible();
    await expect(page.getByText('Meaningful Win')).toBeVisible();
    await expect(page.getByText('Friction Point')).toBeVisible();
    await expect(page.getByText('Let Go Of')).toBeVisible();
    await expect(page.getByText('Tomorrow Priority')).toBeVisible();
  });
});

test.describe('Weekly Reviews', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display weekly reviews page', async ({ page }) => {
    await page.goto('/dashboard/reviews/weekly');
    await expect(page.getByRole('heading', { name: 'Weekly Reviews' })).toBeVisible();
    await expect(page.getByText('Your weekly reflections and insights')).toBeVisible();
    await expect(page.getByRole('link', { name: 'New Weekly Review' })).toBeVisible();
  });

  test('should display new weekly review form', async ({ page }) => {
    await page.goto('/dashboard/reviews/weekly/new');
    await expect(page.getByRole('heading', { name: 'Weekly Review' })).toBeVisible();
  });
});

test.describe('Quarterly Reviews', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display quarterly reviews page', async ({ page }) => {
    await page.goto('/dashboard/reviews/quarterly');
    await expect(page.getByRole('heading', { name: 'Quarterly Reviews' })).toBeVisible();
    await expect(page.getByText('Your quarterly goal alignment and Life Map ratings')).toBeVisible();
    await expect(page.getByRole('link', { name: 'New Quarterly Review' })).toBeVisible();
  });

  test('should display new quarterly review form', async ({ page }) => {
    await page.goto('/dashboard/reviews/quarterly/new');
    await expect(page.getByRole('heading', { name: 'Quarterly Review' })).toBeVisible();
  });
});

test.describe('Annual Reviews', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display annual reviews page', async ({ page }) => {
    await page.goto('/dashboard/reviews/annual');
    await expect(page.getByRole('heading', { name: 'Annual Reviews' })).toBeVisible();
    await expect(page.getByText('Your comprehensive yearly reflections')).toBeVisible();
    await expect(page.getByRole('link', { name: 'New Annual Review' })).toBeVisible();
  });

  test('should display new annual review form', async ({ page }) => {
    await page.goto('/dashboard/reviews/annual/new');
    await expect(page.getByRole('heading', { name: 'Annual Review' })).toBeVisible();
  });
});

test.describe('Goals', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display 1-year goals page', async ({ page }) => {
    await page.goto('/dashboard/goals/1-year');
    await expect(page.getByRole('heading', { name: '1-Year Goals' })).toBeVisible();
    await expect(page.getByText('Your goals for the next 12 months')).toBeVisible();
    await expect(page.getByRole('link', { name: '← Goals' })).toBeVisible();
  });

  test('should display 3-year goals page', async ({ page }) => {
    await page.goto('/dashboard/goals/3-year');
    await expect(page.getByRole('heading', { name: '3-Year Goals' })).toBeVisible();
    await expect(page.getByText('Your medium-term vision (36 months)')).toBeVisible();
  });

  test('should display 10-year goals page', async ({ page }) => {
    await page.goto('/dashboard/goals/10-year');
    await expect(page.getByRole('heading', { name: '10-Year Goals' })).toBeVisible();
    await expect(page.getByText('Your long-term aspirations')).toBeVisible();
  });

  test('should display new goal form', async ({ page }) => {
    await page.goto('/dashboard/goals/new?timeframe=ONE_YEAR');
    await expect(page.getByText('Goal Title')).toBeVisible();
    await expect(page.getByText('Category')).toBeVisible();
  });
});

test.describe('Interviews', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display past year reflection page', async ({ page }) => {
    await page.goto('/dashboard/interviews/past-year-reflection');
    await expect(page.getByRole('heading', { name: 'Past Year Reflection' })).toBeVisible();
  });

  test('should display identity values page', async ({ page }) => {
    await page.goto('/dashboard/interviews/identity-values');
    await expect(page.getByRole('heading', { name: 'Identity & Values' })).toBeVisible();
  });

  test('should display future self page', async ({ page }) => {
    await page.goto('/dashboard/interviews/future-self');
    await expect(page.getByRole('heading', { name: 'Future Self Interview' })).toBeVisible();
  });
});

test.describe('Other Pages', () => {
  test.use({ storageState: 'e2e/.auth/user.json' });

  test('should display timeline page', async ({ page }) => {
    await page.goto('/dashboard/timeline');
    await expect(page.getByRole('heading', { name: 'Timeline' })).toBeVisible();
  });

  test('should display search page', async ({ page }) => {
    await page.goto('/dashboard/search');
    await expect(page.getByRole('heading', { name: 'Search' })).toBeVisible();
  });

  test('should display insights page', async ({ page }) => {
    await page.goto('/dashboard/insights');
    await expect(page.getByRole('heading', { name: 'AI Insights' })).toBeVisible();
  });

  test('should display uploads page', async ({ page }) => {
    await page.goto('/dashboard/uploads');
    await expect(page.getByRole('heading', { name: 'Uploads' })).toBeVisible();
  });

  test('should display billing page', async ({ page }) => {
    await page.goto('/dashboard/billing');
    await expect(page.getByRole('heading', { name: 'Billing' })).toBeVisible();
  });
});
