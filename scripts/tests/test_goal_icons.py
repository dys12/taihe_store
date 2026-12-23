import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from gen_goal_icons import PATHS, render_icon


class GoalIconTests(unittest.TestCase):
    def test_icons_are_distinct_visible_and_not_clipped(self):
        self.assertEqual(len(PATHS), 12)
        rendered = []
        for name in PATHS:
            image = render_icon(name)
            self.assertEqual(image.size, (192, 192))
            self.assertEqual(image.mode, 'RGBA')
            bounds = image.getchannel('A').getbbox()
            self.assertIsNotNone(bounds, name)
            self.assertGreater(bounds[0], 0, name)
            self.assertGreater(bounds[1], 0, name)
            self.assertLess(bounds[2], image.width, name)
            self.assertLess(bounds[3], image.height, name)
            self.assertGreater(bounds[2] - bounds[0], 90, name)
            rendered.append(image.tobytes())
        self.assertEqual(len(set(rendered)), 12)


if __name__ == '__main__':
    unittest.main()
