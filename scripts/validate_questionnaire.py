"""Validate a questionnaire against its schema and check ID relationships."""

import argparse
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit

from jsonschema import Draft7Validator, FormatChecker


SCHEMA_PATH = Path(__file__).resolve().parents[1] / "src" / "questionnaires.schema.jsonc"


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate JSON key: {key!r}")
        result[key] = value
    return result


def reject_constant(value):
    raise ValueError(f"Invalid JSON value: {value}")


def read_json(path):
    with path.open(encoding="utf-8-sig") as file:
        return json.load(file, object_pairs_hook=unique_object, parse_constant=reject_constant)


def valid_image_source(source):
    if source.startswith("data:"):
        return len(source.split(",", 1)[1]) % 4 == 0

    try:
        image_url = urlsplit(source)
        port = image_url.port
        return bool(image_url.hostname) and (port is None or 0 <= port <= 65535)
    except ValueError:
        return False


def check_ids(questions):
    question_ids = set()
    for question in questions:
        question_id = question["id"]
        if question_id in question_ids:
            yield f"Duplicate question ID: {question_id}"
        question_ids.add(question_id)

        option_ids = [option["id"] for option in question["options"]]
        if len(set(option_ids)) != len(option_ids):
            yield f"Question {question_id}: duplicate option IDs"
        missing = sorted(set(question["correctAnswers"]).difference(option_ids))
        if missing:
            yield f"Question {question_id}: unknown correct answer IDs: {', '.join(missing)}"

        menus = []
        for block in question.get("content", []):
            if block["type"] == "image" and not valid_image_source(block["src"]):
                yield f"Question {question_id}: invalid image source"
            if block["type"] == "configuration":
                menus.extend(
                    segment
                    for line in block["lines"]
                    for segment in line
                    if isinstance(segment, dict)
                )
        if menus:
            menu_ids = [option_id for menu in menus for option_id in menu["optionIds"]]
            if len(menu_ids) != len(option_ids) or set(menu_ids) != set(option_ids):
                yield f"Question {question_id}: each option must belong to exactly one menu"

            correct_ids = set(question["correctAnswers"])
            for menu in menus:
                if len(correct_ids.intersection(menu["optionIds"])) != 1:
                    yield f"Question {question_id}: menu {menu['label']!r} must have exactly one correct option"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("questionnaire", type=Path)
    args = parser.parse_args()

    try:
        schema = read_json(SCHEMA_PATH)
        data = read_json(args.questionnaire)
    except (OSError, ValueError) as error:
        print(f"Could not read the schema or questionnaire: {error}", file=sys.stderr)
        return 1

    validator = Draft7Validator(schema, format_checker=FormatChecker())
    errors = [f"{error.json_path}: {error.message}" for error in validator.iter_errors(data)]
    if not errors:
        errors = list(check_ids(data["questions"]))
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1

    print(f"{args.questionnaire}: {len(data['questions'])} questions validated.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
