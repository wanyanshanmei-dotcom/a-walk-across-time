from math import ceil


def finite_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and abs(value) < float('inf')


def make_curve(events):
    """Use monotone cubic Hermite interpolation for both the graph and the score."""
    points = sorted(events, key=lambda event: event['age'])
    slopes = []
    for index in range(len(points) - 1):
        left, right = points[index], points[index + 1]
        slopes.append((right['score'] - left['score']) / (right['age'] - left['age']))

    tangents = []
    for index, point in enumerate(points):
        if len(points) == 1:
            tangent = 0
        elif index == 0:
            tangent = slopes[0]
        elif index == len(points) - 1:
            tangent = slopes[len(slopes) - 1]
        else:
            left, right = slopes[index - 1], slopes[index]
            if left * right <= 0:
                tangent = 0
            else:
                left_width = point['age'] - points[index - 1]['age']
                right_width = points[index + 1]['age'] - point['age']
                first_weight = 2 * right_width + left_width
                second_weight = right_width + 2 * left_width
                tangent = (first_weight + second_weight) / (first_weight / left + second_weight / right)
        tangents.append(tangent)

    def sample(age):
        if not points or age < points[0]['age'] or age > points[len(points) - 1]['age']:
            return None
        if len(points) == 1 or age == points[0]['age']:
            return points[0]['score']

        # Find the first node at or after the requested age.
        low, high = 1, len(points) - 1
        while low < high:
            middle = (low + high) // 2
            if points[middle]['age'] >= age:
                high = middle
            else:
                low = middle + 1
        index = low
        left, right = points[index - 1], points[index]
        if age == right['age']:
            return right['score']
        width = right['age'] - left['age']
        t = (age - left['age']) / width
        score = (
            (2 * t ** 3 - 3 * t ** 2 + 1) * left['score']
            + (t ** 3 - 2 * t ** 2 + t) * width * tangents[index - 1]
            + (-2 * t ** 3 + 3 * t ** 2) * right['score']
            + (t ** 3 - t ** 2) * width * tangents[index]
        )
        value = score if finite_number(score) else left['score'] + t * (right['score'] - left['score'])
        return max(0, min(100, value))

    return {'points': points, 'sample': sample}


def view_range(profile, focus='youth'):
    age = profile['currentAge']
    if focus == 'full':
        return {'start': 0, 'end': max(70, ceil(age / 10) * 10)}
    start = 20 if focus == 'adult' and age > 20 else (10 if age > 10 else 0)
    return {'start': start, 'end': max(1, age)}


def draw_future_scenario(rows, age, random):
    if not finite_number(age) or age >= 70:
        return []
    rank = random()
    path = []
    for row in rows:
        if row['min'] > 70 or row['max'] + 1 <= age:
            continue
        target = rank * sum(row['shares'])
        threshold, band = 0, 3
        for index, share in enumerate(row['shares']):
            threshold += share
            if threshold > target:
                band = index
                break
        # Reflect the step at the edges to keep ranks uniform in every age group.
        next_rank = rank + (random() - 0.5) * 0.62
        rank = -next_rank if next_rank < 0 else (2 - next_rank if next_rank > 1 else next_rank)
        path.append({'label': row['label'], 'min': row['min'], 'max': row['max'], 'band': band})
    return path


def imagined_events(path, latest_age):
    events = [
        {
            'age': (max(latest_age, row['min']) + min(70, row['max'] + 1)) / 2,
            'score': 12.5 + 25 * row['band'],
            'expression': 'flow',
            'label': row['label'],
            'band': row['band'],
        }
        for row in path
    ]
    if path and latest_age < path[0]['min']:
        boundary = dict(events[0])
        boundary['age'] = path[0]['min']
        boundary['boundary'] = True
        events.insert(0, boundary)
    return events
