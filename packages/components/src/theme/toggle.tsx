'use client';

import { useThemeStore } from '@workspace/stores/theme';
import { Theme } from '@workspace/types/theme';
import { Button } from '@workspace/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/dropdown-menu';
import { Moon, Sun } from 'lucide-react';

function ThemeToggle() {
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
          >
            <Sun
              className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
              aria-hidden="true"
            />
            <Moon
              className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
              aria-hidden="true"
            />
            <span className="sr-only">Toggle theme</span>
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        className="bg-popover! before:hidden!"
      >
        <DropdownMenuItem onClick={() => setTheme(Theme.Light)}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme(Theme.Dark)}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme(Theme.System)}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ThemeToggle;
